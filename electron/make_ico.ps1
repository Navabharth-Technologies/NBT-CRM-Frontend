Add-Type -AssemblyName System.Drawing

$src = "c:\Users\Faraz\Desktop\LM_CRM\frontend-web\src\assets\logo.png"
$dst = "c:\Users\Faraz\Desktop\LM_CRM\frontend-web\electron\assets\appIcon.ico"

$bmp = [System.Drawing.Bitmap]::new($src)
$sizes = @(16, 32, 48, 64, 128, 256)

# Render each size as PNG bytes
$images = @()
foreach ($s in $sizes) {
    $resized = [System.Drawing.Bitmap]::new($bmp, $s, $s)
    $stream = [System.IO.MemoryStream]::new()
    $resized.Save($stream, [System.Drawing.Imaging.ImageFormat]::Png)
    $images += $stream.ToArray()
    $stream.Dispose()
    $resized.Dispose()
}
$bmp.Dispose()

# Build ICO binary
$ms = [System.IO.MemoryStream]::new()
$bw = [System.IO.BinaryWriter]::new($ms)

# ICO header
$bw.Write([int16]0)           # reserved
$bw.Write([int16]1)           # type: ICO
$bw.Write([int16]$sizes.Count) # image count

# Directory entries (6 bytes header + count*16 bytes directory)
$dataOffset = 6 + ($sizes.Count * 16)
for ($i = 0; $i -lt $sizes.Count; $i++) {
    $s = $sizes[$i]
    $sz = if ($s -eq 256) { 0 } else { $s }   # 256 is stored as 0 per ICO spec
    $bw.Write([byte]$sz)          # width
    $bw.Write([byte]$sz)          # height
    $bw.Write([byte]0)            # color count (0 = more than 256)
    $bw.Write([byte]0)            # reserved
    $bw.Write([int16]1)           # color planes
    $bw.Write([int16]32)          # bits per pixel
    $bw.Write([int32]$images[$i].Length)  # size of image data
    $bw.Write([int32]$dataOffset)         # offset of image data
    $dataOffset += $images[$i].Length
}

# Write image data
foreach ($img in $images) {
    $bw.Write($img)
}

$bw.Flush()
[System.IO.File]::WriteAllBytes($dst, $ms.ToArray())
$ms.Dispose()
$bw.Dispose()

Write-Host "ICO successfully created at: $dst" -ForegroundColor Green
Write-Host "File size: $([Math]::Round((Get-Item $dst).Length / 1KB, 1)) KB"
