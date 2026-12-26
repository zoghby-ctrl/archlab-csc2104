# Run via Windows PowerShell 5.1 after scripts/sources.py
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Runtime.WindowsRuntime
[void][Windows.Media.Ocr.OcrEngine,Windows.Foundation,ContentType=WindowsRuntime]
[void][Windows.Storage.StorageFile,Windows.Storage,ContentType=WindowsRuntime]
[void][Windows.Storage.Streams.IRandomAccessStream,Windows.Storage.Streams,ContentType=WindowsRuntime]
[void][Windows.Graphics.Imaging.BitmapDecoder,Windows.Graphics.Imaging,ContentType=WindowsRuntime]
[void][Windows.Graphics.Imaging.SoftwareBitmap,Windows.Graphics.Imaging,ContentType=WindowsRuntime]
[void][Windows.Globalization.Language,Windows.Globalization,ContentType=WindowsRuntime]
$method=[System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.IsGenericMethod -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' } | Select-Object -First 1
function Read-Operation($op,$type) {
  $task=$method.MakeGenericMethod($type).Invoke($null,@($op))
  $task.GetAwaiter().GetResult()
}
$engine=[Windows.Media.Ocr.OcrEngine]::TryCreateFromLanguage([Windows.Globalization.Language]::new("en-US"))
foreach($section in 7,8,10,11,1,2,3,4,5) {
  $results = foreach($file in Get-ChildItem "tmp/pdfs/$section" -Filter "*.png" | Sort-Object {[int]$_.BaseName}) {
    $src=Read-Operation ([Windows.Storage.StorageFile]::GetFileFromPathAsync($file.FullName)) ([Windows.Storage.StorageFile])
    $stream=Read-Operation ($src.OpenAsync([Windows.Storage.FileAccessMode]::Read)) ([Windows.Storage.Streams.IRandomAccessStream])
    $decoder=Read-Operation ([Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($stream)) ([Windows.Graphics.Imaging.BitmapDecoder])
    $bmp=Read-Operation ($decoder.GetSoftwareBitmapAsync()) ([Windows.Graphics.Imaging.SoftwareBitmap])
    $result=Read-Operation ($engine.RecognizeAsync($bmp)) ([Windows.Media.Ocr.OcrResult])
    "$section.$($file.BaseName) "+(($result.Lines | Where-Object { $section -lt 7 -or $_.Words[0].BoundingRect.Y -lt 530 } | ForEach-Object {$_.Text}) -join " ")
    $bmp.Dispose()
    $stream.Dispose()
  }
  Set-Content -Encoding utf8 -Path "tmp/pdfs/$section-ocr.txt" -Value $results
  Write-Output $section
}
