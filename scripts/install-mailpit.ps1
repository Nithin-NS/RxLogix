$ErrorActionPreference='Stop'
$root=Join-Path $PSScriptRoot '..\.data'
New-Item -ItemType Directory -Path $root -Force | Out-Null
$archive=Join-Path $root 'mailpit.zip'
$expected='9d2c3cff5066130b4ec441a6d4e8bc53bc291ad9eaaab640ae120f912d708d27'
if (!(Test-Path -LiteralPath $archive) -or (Get-FileHash -LiteralPath $archive -Algorithm SHA256).Hash -ne $expected) {
  Invoke-WebRequest -UseBasicParsing -Uri 'https://github.com/axllent/mailpit/releases/download/v1.35.1/mailpit-windows-amd64.zip' -OutFile $archive
}
if ((Get-FileHash -LiteralPath $archive -Algorithm SHA256).Hash -ne $expected) { throw 'Mailpit download checksum mismatch' }
$dest=Join-Path $root 'mailpit'
if (!(Test-Path -LiteralPath (Join-Path $dest 'mailpit.exe'))) {
  Expand-Archive -LiteralPath $archive -DestinationPath $dest
}
Write-Output 'Mailpit installed. Run npm run mailpit to open the local service.'
