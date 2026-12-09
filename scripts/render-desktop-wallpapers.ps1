$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

$root = 'C:\Understand_bible\02_Codex_Workspace'
$sceneryDir = Join-Path $root 'apps\web\public\wallpapers\scenery'
$webBibleDir = Join-Path $root 'apps\web\public\bibles\eng-web'
$outDir = Join-Path $root 'exports\desktop-wallpapers'
New-Item -ItemType Directory -Force -Path $outDir | Out-Null

function Get-WebVerse([string]$bookId, [int]$ch, [int]$v) {
  $p = Join-Path $webBibleDir "$bookId.json"
  $json = Get-Content $p -Raw -Encoding UTF8 | ConvertFrom-Json
  $list = $json.chapters."$ch"
  $hit = $list | Where-Object { $_.v -eq $v } | Select-Object -First 1
  return $hit.t
}

$entries = @(
  @{ file = '01-eagle-peaks.jpg';     word = 'Strength';     book = 'ISA'; bookName = 'Isaiah';      ch = 40; v = 31 },
  @{ file = '02-deer-forest.jpg';     word = 'Still Waters'; book = 'PSA'; bookName = 'Psalms';      ch = 23; v = 2  },
  @{ file = '03-doves-olive.jpg';     word = 'Peace';        book = 'JHN'; bookName = 'John';        ch = 14; v = 27 },
  @{ file = '04-lion-savannah.jpg';   word = 'Courage';      book = 'JOS'; bookName = 'Joshua';      ch = 1;  v = 9  },
  @{ file = '05-sparrows-dawn.jpg';   word = 'Care';         book = 'MAT'; bookName = 'Matthew';     ch = 10; v = 31 },
  @{ file = '06-gazelle-cliffs.jpg';  word = 'Joy';          book = 'HAB'; bookName = 'Habakkuk';    ch = 3;  v = 19 },
  @{ file = '07-swans-lake.jpg';      word = 'Purity';       book = 'PSA'; bookName = 'Psalms';      ch = 51; v = 10 },
  @{ file = '08-monarch-meadow.jpg';  word = 'Renewal';      book = '2CO'; bookName = '2 Corinthians'; ch = 5; v = 17 },
  @{ file = '09-dolphins-sea.jpg';    word = 'Creation';     book = 'PSA'; bookName = 'Psalms';      ch = 104; v = 24 },
  @{ file = '10-galilee-boat.jpg';    word = 'Calm';         book = 'MRK'; bookName = 'Mark';        ch = 4;  v = 39 },
  @{ file = '11-mountain-stream.jpg'; word = 'Life';         book = 'PSA'; bookName = 'Psalms';      ch = 1;  v = 3  },
  @{ file = '12-sage-hills.jpg';      word = 'Shepherd';     book = 'PSA'; bookName = 'Psalms';      ch = 23; v = 1  },
  @{ file = '13-wheat-harvest.jpg';   word = 'Harvest';      book = 'GAL'; bookName = 'Galatians';   ch = 6;  v = 9  },
  @{ file = '14-almond-blossoms.jpg'; word = 'Hope';         book = 'JER'; bookName = 'Jeremiah';    ch = 29; v = 11 },
  @{ file = '15-harbor-skyline.jpg';  word = 'Light';        book = 'MAT'; bookName = 'Matthew';     ch = 5;  v = 14 }
)

$dayIndex = 1
foreach ($item in $entries) {
  $srcPath = Join-Path $sceneryDir $item.file
  $verseText = Get-WebVerse $item.book $item.ch $item.v
  if (-not $verseText) { throw "Missing verse $($item.book) $($item.ch):$($item.v)" }

  $bg = [System.Drawing.Image]::FromFile($srcPath)
  $bmp = New-Object System.Drawing.Bitmap(1920, 1080)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic

  # 1. Draw base 1920x1080 scenery
  $g.DrawImage($bg, 0, 0, 1920, 1080)

  # 2. Smooth right-edge warm ivory mist feather so dark text stays crisp & clean on right safe zone
  $gradRect = New-Object System.Drawing.Rectangle(980, 0, 940, 1080)
  $gradBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
    (New-Object System.Drawing.Point(980, 0)),
    (New-Object System.Drawing.Point(1920, 0)),
    [System.Drawing.Color]::FromArgb(0, 252, 249, 241),
    [System.Drawing.Color]::FromArgb(236, 252, 249, 241)
  )
  $blend = New-Object System.Drawing.Drawing2D.ColorBlend(3)
  $blend.Colors = @(
    [System.Drawing.Color]::FromArgb(0, 252, 249, 241),
    [System.Drawing.Color]::FromArgb(185, 252, 249, 241),
    [System.Drawing.Color]::FromArgb(242, 252, 249, 241)
  )
  $blend.Positions = @(0.0, 0.35, 1.0)
  $gradBrush.InterpolationColors = $blend
  $g.FillRectangle($gradBrush, $gradRect)

  # 3. Crisp typography in right column (left side stays completely open for desktop icons)
  $colX = 1245
  $colW = 585

  $tagFont = New-Object System.Drawing.Font('Segoe UI', 14, [System.Drawing.FontStyle]::Bold)
  $verseFontSize = if ($verseText.Length -gt 145) { 27 } elseif ($verseText.Length -gt 95) { 31 } else { 35 }
  $verseFont = New-Object System.Drawing.Font('Georgia', $verseFontSize, [System.Drawing.FontStyle]::Italic)
  $refFont = New-Object System.Drawing.Font('Segoe UI', 19, [System.Drawing.FontStyle]::Bold)
  $footFont = New-Object System.Drawing.Font('Segoe UI', 12.5, [System.Drawing.FontStyle]::Bold)

  $goldBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 124, 86, 22))
  $darkBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 19, 41, 32))
  $mutedBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(190, 24, 61, 50))
  $pillBg = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(230, 247, 242, 228))
  $pillPen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(180, 197, 161, 90), 2)

  $cleanVerse = $verseText.Trim().Trim([char]0x22, [char]0x201C, [char]0x201D)
  $quote = [string]::Concat([char]0x201C, $cleanVerse, [char]0x201D)
  $sf = New-Object System.Drawing.StringFormat
  $sf.Alignment = [System.Drawing.StringAlignment]::Near
  $sf.LineAlignment = [System.Drawing.StringAlignment]::Near
  $verseSize = $g.MeasureString($quote, $verseFont, $colW, $sf)

  $totalBlockH = 44 + 26 + $verseSize.Height + 28 + 34
  $startY = [Math]::Max(170, [int]((1080 - $totalBlockH) / 2))

  # Category pill
  $tagText = "TODAY'S WORD  $([char]0x00B7)  $($item.word.ToUpper())"
  $tagMeasure = $g.MeasureString($tagText, $tagFont)
  $pillW = [int]($tagMeasure.Width + 28)
  $pillH = 38
  $path = New-Object System.Drawing.Drawing2D.GraphicsPath
  $r = 19
  $path.AddArc($colX, $startY, $r * 2, $r * 2, 180, 90)
  $path.AddArc($colX + $pillW - $r * 2, $startY, $r * 2, $r * 2, 270, 90)
  $path.AddArc($colX + $pillW - $r * 2, $startY + $pillH - $r * 2, $r * 2, $r * 2, 0, 90)
  $path.AddArc($colX, $startY + $pillH - $r * 2, $r * 2, $r * 2, 90, 90)
  $path.CloseFigure()
  $g.FillPath($pillBg, $path)
  $g.DrawPath($pillPen, $path)
  $g.DrawString($tagText, $tagFont, $goldBrush, $colX + 14, $startY + 7)

  # Verse body
  $verseY = $startY + $pillH + 26
  $verseRect = [System.Drawing.RectangleF]::new(
    [float]$colX,
    [float]$verseY,
    [float]$colW,
    [float]($verseSize.Height + 20)
  )
  $g.DrawString($quote, $verseFont, $darkBrush, $verseRect, $sf)

  # Reference line
  $refY = $verseY + $verseSize.Height + 24
  $refLine = "$([char]0x2014)  $($item.bookName) $($item.ch):$($item.v)  $([char]0x00B7)  WEB"
  $g.DrawString($refLine, $refFont, $goldBrush, $colX, $refY)

  # Subtle signature cleanly placed at bottom-right
  $g.DrawString('Understand Bible', $footFont, $mutedBrush, 1665, 1020)

  $safeWord = ($item.word -replace '[^a-zA-Z0-9]+', '-')
  $outName = ("Day-{0:D2}-{1}-{2}.png" -f $dayIndex, $safeWord, ($item.file -replace '\.jpg$', ''))
  $outPath = Join-Path $outDir $outName
  $bmp.Save($outPath, [System.Drawing.Imaging.ImageFormat]::Png)

  $path.Dispose(); $pillPen.Dispose(); $pillBg.Dispose(); $mutedBrush.Dispose()
  $darkBrush.Dispose(); $goldBrush.Dispose(); $footFont.Dispose(); $refFont.Dispose()
  $verseFont.Dispose(); $tagFont.Dispose(); $gradBrush.Dispose()
  $g.Dispose(); $bmp.Dispose(); $bg.Dispose()

  $dayIndex += 1
}

Get-ChildItem $outDir -Filter *.png | Select-Object Name, @{N='KB';E={[math]::Round($_.Length/1KB)}}
