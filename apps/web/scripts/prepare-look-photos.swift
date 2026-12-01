// Turns AI-generated (or photographed) wig images into Hair Studio demo
// assets: people cut out of their background with macOS's built-in subject
// lifting (Vision, macOS 14+), placed on transparent canvases so they stand
// on the page's floor.
//
//   swift scripts/prepare-look-photos.swift portrait <in> <out.png>
//       One person, cut out, standing bottom-centre on a 3:4 canvas.
//   swift scripts/prepare-look-photos.swift sheet <in> <out-dir>
//       A turnaround sheet (8 views of one person in a 4×2 grid, read left
//       to right, top row first) → out-dir/spin-0.png … spin-7.png, each view
//       kept where the sheet drew it, so the spin doesn't jump.
//   swift scripts/prepare-look-photos.swift object <in> <out.png>
//       A product still, cut out, centred on a square canvas.
//
// See docs/hair-studio-demo-photos.md for how the source images are made.
import AppKit
import CoreImage
import Foundation
import Vision

let portraitSize = CGSize(width: 600, height: 800)
let spinSize = CGSize(width: 480, height: 640)
let objectSize = CGSize(width: 600, height: 600)
let context = CIContext()

func fail(_ message: String) -> Never {
  FileHandle.standardError.write((message + "\n").data(using: .utf8)!)
  exit(1)
}

func loadImage(_ path: String) -> CGImage {
  guard let source = CGImageSourceCreateWithURL(URL(fileURLWithPath: path) as CFURL, nil),
        let image = CGImageSourceCreateImageAtIndex(source, 0, nil) else { fail("Can't read \(path)") }
  return image
}

func writePNG(_ image: CGImage, _ path: String) {
  let url = URL(fileURLWithPath: path)
  try? FileManager.default.createDirectory(at: url.deletingLastPathComponent(), withIntermediateDirectories: true)
  guard let destination = CGImageDestinationCreateWithURL(url as CFURL, "public.png" as CFString, 1, nil) else { fail("Can't write \(path)") }
  CGImageDestinationAddImage(destination, image, nil)
  if !CGImageDestinationFinalize(destination) { fail("Can't write \(path)") }
}

/// Every foreground subject in the image lifted out, at the image's full size (not cropped).
func liftSubject(_ image: CGImage) -> CGImage {
  let request = VNGenerateForegroundInstanceMaskRequest()
  let handler = VNImageRequestHandler(cgImage: image)
  do { try handler.perform([request]) } catch { fail("Vision failed: \(error)") }
  guard let result = request.results?.first,
        let buffer = try? result.generateMaskedImage(ofInstances: result.allInstances, from: handler, croppedToInstancesExtent: false)
  else { fail("No subject found") }
  let lifted = CIImage(cvPixelBuffer: buffer)
  return context.createCGImage(lifted, from: lifted.extent)!
}

/// Bounding box of the non-transparent pixels, top-left origin.
func alphaBounds(_ image: CGImage) -> CGRect {
  let width = image.width, height = image.height
  var pixels = [UInt8](repeating: 0, count: width * height * 4)
  let ctx = CGContext(data: &pixels, width: width, height: height, bitsPerComponent: 8, bytesPerRow: width * 4,
                      space: CGColorSpaceCreateDeviceRGB(), bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
  ctx.draw(image, in: CGRect(x: 0, y: 0, width: width, height: height))
  var minX = width, minY = height, maxX = -1, maxY = -1
  for y in 0..<height {
    for x in 0..<width where pixels[(y * width + x) * 4 + 3] > 24 {
      minX = min(minX, x); maxX = max(maxX, x); minY = min(minY, y); maxY = max(maxY, y)
    }
  }
  if maxX < 0 { return .zero }
  return CGRect(x: minX, y: minY, width: maxX - minX + 1, height: maxY - minY + 1)
}

/// Draw `image` scaled by `scale` onto a transparent canvas, bottom-centre (or centred).
func place(_ image: CGImage, scale: CGFloat, on size: CGSize, centred: Bool = false) -> CGImage {
  let ctx = CGContext(data: nil, width: Int(size.width), height: Int(size.height), bitsPerComponent: 8, bytesPerRow: 0,
                      space: CGColorSpaceCreateDeviceRGB(), bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
  ctx.interpolationQuality = .high
  let w = CGFloat(image.width) * scale, h = CGFloat(image.height) * scale
  let y = centred ? (size.height - h) / 2 : 0 // CoreGraphics origin is bottom-left
  ctx.draw(image, in: CGRect(x: (size.width - w) / 2, y: y, width: w, height: h))
  return ctx.makeImage()!
}

func fitScale(_ sizes: [CGSize], into canvas: CGSize, fill: CGFloat = 0.97) -> CGFloat {
  sizes.map { min(canvas.width * fill / $0.width, canvas.height * fill / $0.height) }.min() ?? 1
}

/// The whole subject as one cut-out, cropped to the subject.
func wholeSubject(_ image: CGImage) -> CGImage {
  let lifted = liftSubject(image)
  return lifted.cropping(to: alphaBounds(lifted))!
}

let args = CommandLine.arguments
guard args.count == 4 else { fail("usage: prepare-look-photos.swift portrait|sheet|object <in> <out>") }
let (mode, input, output) = (args[1], args[2], args[3])
let source = loadImage(input)

switch mode {
case "portrait":
  let subject = wholeSubject(source)
  let scale = fitScale([CGSize(width: subject.width, height: subject.height)], into: portraitSize)
  writePNG(place(subject, scale: scale, on: portraitSize), output)
  print("wrote \(output)")

case "object":
  let subject = wholeSubject(source)
  let scale = fitScale([CGSize(width: subject.width, height: subject.height)], into: objectSize, fill: 0.86)
  writePNG(place(subject, scale: scale, on: objectSize, centred: true), output)
  print("wrote \(output)")

case "sheet":
  // Views on AI sheets often touch, so Vision would see one figure. Cut the
  // sheet into its 4×2 grid first (read left to right, top row first), then
  // lift the person out of each cell. Cells keep their full size, so each
  // view stays where the sheet drew it and the spin doesn't jump.
  let (columns, rows) = (4, 2)
  let cellWidth = source.width / columns, cellHeight = source.height / rows
  var frames: [CGImage] = []
  for row in 0..<rows {
    for column in 0..<columns {
      let cell = source.cropping(to: CGRect(x: column * cellWidth, y: row * cellHeight, width: cellWidth, height: cellHeight))!
      frames.append(liftSubject(cell))
    }
  }
  let scale = fitScale([CGSize(width: cellWidth, height: cellHeight)], into: spinSize, fill: 1)
  for (index, frame) in frames.enumerated() {
    writePNG(place(frame, scale: scale, on: spinSize), "\(output)/spin-\(index).png")
  }
  print("wrote \(frames.count) frames to \(output)")

default:
  fail("unknown mode \(mode)")
}
