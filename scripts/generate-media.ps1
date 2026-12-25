$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
Add-Type -AssemblyName System.Speech
$scenes = Get-Content -Raw 'infrastructure/fixtures/media-scenes.json' | ConvertFrom-Json
$work = Join-Path (Get-Location) '.data/media-build'
$out = Join-Path (Get-Location) 'infrastructure/fixtures/media'
New-Item -ItemType Directory -Force $work,$out | Out-Null
$speech = [System.Speech.Synthesis.SpeechSynthesizer]::new()
$speech.Rate = 0
function Format-VttTime([double]$Seconds) {
  $ms = [int][Math]::Round($Seconds * 1000)
  return ('{0:00}:{1:00}:{2:00}.{3:000}' -f [Math]::Floor($ms/3600000),([Math]::Floor($ms/60000)%60),([Math]::Floor($ms/1000)%60),($ms%1000))
}
foreach ($kind in @('film','webinar','podcast')) {
  $time = 0.0
  $vttEn = "WEBVTT`n`n"
  $vttJa = "WEBVTT`n`n"
  $segments = @()
  $waves = @()
  $index = 0
  foreach ($scene in $scenes.$kind) {
    $index++
    $stem = Join-Path $work "$kind-$index"
    $speech.SetOutputToWaveFile("$stem.wav")
    $speech.Speak($scene.en)
    $speech.SetOutputToNull()
    $duration = [double](& ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "$stem.wav")
    $end = $time + $duration + 0.6
    $vttEn += "$(Format-VttTime $time) --> $(Format-VttTime $end)`n$($scene.en)`n`n"
    $vttJa += "$(Format-VttTime $time) --> $(Format-VttTime $end)`n$($scene.ja)`n`n"
    $time = $end
    $waves += "$stem.wav"
    if ($kind -ne 'podcast') {
      $bitmap = [System.Drawing.Bitmap]::new(1280,720)
      $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
      $graphics.SmoothingMode = 'AntiAlias'
      $graphics.Clear([System.Drawing.ColorTranslator]::FromHtml('#fff0e6'))
      $ink = [System.Drawing.SolidBrush]::new([System.Drawing.ColorTranslator]::FromHtml('#18232f'))
      $accent = [System.Drawing.SolidBrush]::new([System.Drawing.ColorTranslator]::FromHtml('#a8370b'))
      $titleFont = [System.Drawing.Font]::new('Segoe UI',52,[System.Drawing.FontStyle]::Bold)
      $smallFont = [System.Drawing.Font]::new('Segoe UI',24)
      $graphics.FillRectangle($accent,70,95,90,8)
      $graphics.DrawString('RxLogix development example',$smallFont,$accent,70,40)
      $graphics.DrawString($scene.title,$titleFont,$ink,70,180)
      $graphics.DrawString("Step $index of $($scenes.$kind.Count)",$smallFont,$ink,70,320)
      for ($n=0; $n -lt $scenes.$kind.Count; $n++) {
        $brush = if ($n -lt $index) { $accent } else { $ink }
        $graphics.FillRectangle($brush,70+($n*120),410,95,8)
      }
      $graphics.DrawString('Synthetic content for development review',$smallFont,$ink,70,640)
      $bitmap.Save("$stem.png",[System.Drawing.Imaging.ImageFormat]::Png)
      $titleFont.Dispose(); $smallFont.Dispose(); $ink.Dispose(); $accent.Dispose(); $graphics.Dispose(); $bitmap.Dispose()
      & ffmpeg -hide_banner -loglevel error -y -loop 1 -i "$stem.png" -i "$stem.wav" -t ($duration+0.6) -r 24 -c:v libx264 -preset veryfast -pix_fmt yuv420p -c:a aac -af apad "$stem.mp4"
      if ($LASTEXITCODE -ne 0) { throw 'Video encoding failed' }
      $segments += "$stem.mp4"
    }
  }
  $vttEn | Set-Content -Encoding utf8 (Join-Path $out "$kind-en.vtt")
  $vttJa | Set-Content -Encoding utf8 (Join-Path $out "$kind-ja.vtt")
  $files = if ($kind -eq 'podcast') { $waves } else { $segments }
  $list = Join-Path $work "$kind-list.txt"
  ($files | ForEach-Object { "file '$($_.Replace('\','/'))'" }) | Set-Content -Encoding ascii $list
  if ($kind -eq 'podcast') {
    & ffmpeg -hide_banner -loglevel error -y -f concat -safe 0 -i $list -c:a libmp3lame (Join-Path $out 'development-podcast.mp3')
  } else {
    $filename = if ($kind -eq 'film') { 'development-film.mp4' } else { 'signal-webinar.mp4' }
    & ffmpeg -hide_banner -loglevel error -y -f concat -safe 0 -i $list -c copy (Join-Path $out $filename)
  }
  if ($LASTEXITCODE -ne 0) { throw 'Media assembly failed' }
}
$speech.Dispose()
