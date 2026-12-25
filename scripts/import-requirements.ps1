param([string]$Workbook = 'RxLogix_Website_Requirements.xlsx')
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression.FileSystem
$zip = [System.IO.Compression.ZipFile]::OpenRead((Resolve-Path $Workbook))
function Read-ZipEntry([string]$Name) {
  $entry = $zip.GetEntry($Name)
  if (!$entry) { return $null }
  $reader = [System.IO.StreamReader]::new($entry.Open())
  try { $reader.ReadToEnd() } finally { $reader.Dispose() }
}
try {
  [xml]$book = Read-ZipEntry 'xl/workbook.xml'
  [xml]$rels = Read-ZipEntry 'xl/_rels/workbook.xml.rels'
  [xml]$strings = Read-ZipEntry 'xl/sharedStrings.xml'
  $shared = @()
  if ($strings) {
    foreach ($item in $strings.sst.si) {
      $shared += ($item.SelectNodes('.//*[local-name()="t"]') | ForEach-Object { $_.InnerText }) -join ''
    }
  }
  $sheet = $book.workbook.sheets.sheet | Where-Object name -eq 'Requirements'
  $relId = $sheet.GetAttribute('id', 'http://schemas.openxmlformats.org/officeDocument/2006/relationships')
  $target = ($rels.Relationships.Relationship | Where-Object Id -eq $relId).Target
  $entryName = if ($target.StartsWith('/')) { $target.TrimStart('/') } else { 'xl/' + $target }
  [xml]$data = Read-ZipEntry $entryName
  $rows = @()
  foreach ($row in $data.SelectNodes('//*[local-name()="sheetData"]/*[local-name()="row"]')) {
    $cells = @{}
    foreach ($cell in $row.SelectNodes('./*[local-name()="c"]')) {
      $value = $cell.SelectSingleNode('./*[local-name()="v"]')
      $v = if ($cell.GetAttribute('t') -eq 's' -and $value) { $shared[[int]$value.InnerText] }
        elseif ($cell.GetAttribute('t') -eq 'inlineStr') { ($cell.SelectNodes('.//*[local-name()="t"]') | ForEach-Object { $_.InnerText }) -join '' }
        elseif ($value) { $value.InnerText } else { '' }
      $cells[($cell.GetAttribute('r') -replace '\d','')] = $v
    }
    if ($cells.A -match '^[A-Z]+-\d{2}$') {
      $rows += [ordered]@{ id=$cells.A; area=$cells.B; page=$cells.C; feature=$cells.D; functionality=$cells.E; acceptance=$cells.F; priority=$cells.G; owner=$cells.H; originalStatus=$cells.I; path=$cells.K }
    }
  }
  if ($rows.Count -ne 113) { throw "Expected 113 requirements, found $($rows.Count)" }
  New-Item -ItemType Directory -Force 'docs' | Out-Null
  $rows | ConvertTo-Json -Depth 5 | Set-Content -Encoding utf8 'docs/requirements-source.json'
  $prompt = Get-Content -Raw 'RxLogix-Codex-Prompt.md'
  $promptIds = @([regex]::Matches($prompt, '\*\*([A-Z]+-\d{2}) ·') | ForEach-Object { $_.Groups[1].Value })
  $missing = @($rows | Where-Object { $_.id -notin $promptIds } | ForEach-Object { $_.id })
  $extra = @($promptIds | Where-Object { $_ -notin $rows.id })
  if ($missing.Count -or $extra.Count) { throw "ID mismatch. Missing $missing Extra $extra" }
  Write-Output "Imported $($rows.Count) workbook rows; all IDs match the prompt."
} finally { $zip.Dispose() }
