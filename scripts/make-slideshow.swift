// Makes a silent, looping MP4 from a series of images, crossfading between them. Needs macOS with Xcode's tools.
//
//   swift -suppress-warnings scripts/make-slideshow.swift out.mp4 image1.jpg image2.png ...
//
// Each image gets SECONDS on screen, the last FADE of which dissolves into the next one. The last image dissolves
// back into the first, so the clip loops without a jump and its first frame matches a cover photo of image1.
// The video takes the first image's size; other shapes are scaled to fill it and cropped.
// Override the defaults with environment variables: SECONDS=2 FADE=0.5 BITRATE=1200000

import AVFoundation
import ImageIO

func fail(_ message: String) -> Never {
    FileHandle.standardError.write(Data((message + "\n").utf8))
    exit(1)
}

let args = Array(CommandLine.arguments.dropFirst())
guard args.count >= 3 else { fail("Usage: swift make-slideshow.swift out.mp4 image1 image2 [...]") }

let env = ProcessInfo.processInfo.environment
func setting(_ name: String, _ fallback: Double) -> Double { env[name].flatMap(Double.init) ?? fallback }

let fps: Int32 = 30
let framesPerImage = Int((setting("SECONDS", 2) * Double(fps)).rounded())
let fadeFrames = min(Int((setting("FADE", 0.5) * Double(fps)).rounded()), framesPerImage)
let bitrate = Int(setting("BITRATE", 1_200_000))

let images: [CGImage] = args.dropFirst().map { path in
    guard let source = CGImageSourceCreateWithURL(URL(fileURLWithPath: path) as CFURL, nil),
          let image = CGImageSourceCreateImageAtIndex(source, 0, nil)
    else { fail("Can't read image: \(path)") }
    return image
}
// H.264 needs even dimensions.
let width = images[0].width / 2 * 2
let height = images[0].height / 2 * 2

let output = URL(fileURLWithPath: args[0])
try? FileManager.default.removeItem(at: output)
let writer = try AVAssetWriter(outputURL: output, fileType: .mp4)
// Puts the index at the front of the file, so browsers can start playing before it has all arrived.
writer.shouldOptimizeForNetworkUse = true

let input = AVAssetWriterInput(mediaType: .video, outputSettings: [
    AVVideoCodecKey: AVVideoCodecType.h264,
    AVVideoWidthKey: width,
    AVVideoHeightKey: height,
    AVVideoColorPropertiesKey: [
        AVVideoColorPrimariesKey: AVVideoColorPrimaries_ITU_R_709_2,
        AVVideoTransferFunctionKey: AVVideoTransferFunction_ITU_R_709_2,
        AVVideoYCbCrMatrixKey: AVVideoYCbCrMatrix_ITU_R_709_2,
    ],
    AVVideoCompressionPropertiesKey: [
        AVVideoAverageBitRateKey: bitrate,
        AVVideoProfileLevelKey: AVVideoProfileLevelH264HighAutoLevel,
        AVVideoMaxKeyFrameIntervalKey: framesPerImage,
    ],
])
input.expectsMediaDataInRealTime = false
let adaptor = AVAssetWriterInputPixelBufferAdaptor(assetWriterInput: input, sourcePixelBufferAttributes: [
    kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA,
    kCVPixelBufferWidthKey as String: width,
    kCVPixelBufferHeightKey as String: height,
])
writer.add(input)
guard writer.startWriting() else { fail("Can't write video: \(String(describing: writer.error))") }
writer.startSession(atSourceTime: .zero)

let colorSpace = CGColorSpace(name: CGColorSpace.sRGB)!

func draw(_ image: CGImage, in context: CGContext, alpha: CGFloat) {
    let scale = max(CGFloat(width) / CGFloat(image.width), CGFloat(height) / CGFloat(image.height))
    let w = CGFloat(image.width) * scale, h = CGFloat(image.height) * scale
    context.setAlpha(alpha)
    context.draw(image, in: CGRect(x: (CGFloat(width) - w) / 2, y: (CGFloat(height) - h) / 2, width: w, height: h))
}

var frame: Int64 = 0
for (index, image) in images.enumerated() {
    let next = images[(index + 1) % images.count]
    for step in 0..<framesPerImage {
        while !input.isReadyForMoreMediaData {
            if writer.status == .failed { fail("Encoding failed: \(String(describing: writer.error))") }
            Thread.sleep(forTimeInterval: 0.005)
        }
        var buffer: CVPixelBuffer?
        CVPixelBufferPoolCreatePixelBuffer(nil, adaptor.pixelBufferPool!, &buffer)
        guard let pixels = buffer else { fail("Can't allocate a frame") }
        CVPixelBufferLockBaseAddress(pixels, [])
        let context = CGContext(
            data: CVPixelBufferGetBaseAddress(pixels), width: width, height: height, bitsPerComponent: 8,
            bytesPerRow: CVPixelBufferGetBytesPerRow(pixels), space: colorSpace,
            bitmapInfo: CGImageAlphaInfo.premultipliedFirst.rawValue | CGBitmapInfo.byteOrder32Little.rawValue)!
        context.interpolationQuality = .high
        context.setFillColor(CGColor(red: 0, green: 0, blue: 0, alpha: 1))
        context.fill(CGRect(x: 0, y: 0, width: width, height: height))
        draw(image, in: context, alpha: 1)
        let fadeStep = step - (framesPerImage - fadeFrames)
        if fadeStep >= 0 { draw(next, in: context, alpha: CGFloat(fadeStep + 1) / CGFloat(fadeFrames + 1)) }
        CVPixelBufferUnlockBaseAddress(pixels, [])
        guard adaptor.append(pixels, withPresentationTime: CMTime(value: frame, timescale: fps)) else {
            fail("Encoding failed: \(String(describing: writer.error))")
        }
        frame += 1
    }
}

input.markAsFinished()
writer.endSession(atSourceTime: CMTime(value: frame, timescale: fps))
let done = DispatchSemaphore(value: 0)
writer.finishWriting { done.signal() }
done.wait()
guard writer.status == .completed else { fail("Encoding failed: \(String(describing: writer.error))") }
// Moving the index to the front can leave a temporary copy ("out.mp4.sb-...") behind.
let folder = output.deletingLastPathComponent()
for name in (try? FileManager.default.contentsOfDirectory(atPath: folder.path)) ?? [] where name.hasPrefix(output.lastPathComponent + ".sb-") {
    try? FileManager.default.removeItem(at: folder.appendingPathComponent(name))
}
print("Wrote \(output.path): \(images.count) images, \(Double(frame) / Double(fps))s, \(width)×\(height)")
