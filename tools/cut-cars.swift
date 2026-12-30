import Foundation
import Vision
import CoreImage
import ImageIO
// usage: cut <srcdir> <outdir>
let a = CommandLine.arguments, src = URL(fileURLWithPath:a[1]), out = URL(fileURLWithPath:a[2])
let ctx = CIContext()
for f in try! FileManager.default.contentsOfDirectory(at:src, includingPropertiesForKeys:nil).sorted(by:{$0.path<$1.path}) {
  autoreleasepool {
    let n = f.deletingPathExtension().lastPathComponent
    guard let s = CGImageSourceCreateWithURL(f as CFURL,nil), let im = CGImageSourceCreateThumbnailAtIndex(s,0,[kCGImageSourceCreateThumbnailFromImageAlways:true,kCGImageSourceThumbnailMaxPixelSize:1800,kCGImageSourceCreateThumbnailWithTransform:true] as CFDictionary) else { print(n,"unreadable"); return }
    let rq = VNGenerateForegroundInstanceMaskRequest(), h = VNImageRequestHandler(cgImage:im)
    do { try h.perform([rq]); guard let o = rq.results?.first else { print(n,"nothing"); return }
      // keep the biggest object only
      var best = IndexSet(), area = 0
      for i in o.allInstances { let m = try o.generateMask(forInstances:IndexSet(integer:i)); CVPixelBufferLockBaseAddress(m,.readOnly)
        let w = CVPixelBufferGetWidth(m), hh = CVPixelBufferGetHeight(m), bpr = CVPixelBufferGetBytesPerRow(m)/4, p = CVPixelBufferGetBaseAddress(m)!.assumingMemoryBound(to:Float32.self); var c = 0
        for y in stride(from:0,to:hh,by:2) { for x in stride(from:0,to:w,by:2) where p[y*bpr+x] > 0.5 { c += 1 } }
        CVPixelBufferUnlockBaseAddress(m,.readOnly); if c > area { area = c; best = IndexSet(integer:i) } }
      let b = try o.generateMaskedImage(ofInstances:best, from:h, croppedToInstancesExtent:true), ci = CIImage(cvPixelBuffer:b)
      try ctx.writePNGRepresentation(of:ci, to:out.appendingPathComponent(n+".png"), format:.RGBA8, colorSpace:CGColorSpace(name:CGColorSpace.sRGB)!)
      print(n, im.width, im.height, Int(ci.extent.width), Int(ci.extent.height), o.allInstances.count)
    } catch { print(n,"error",error.localizedDescription) } } }
