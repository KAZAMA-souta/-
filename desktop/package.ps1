param([Parameter(Mandatory=$true)][string]$Destination)
$ErrorActionPreference='Stop'
Set-Location (Split-Path $PSScriptRoot)
$root=[IO.Path]::GetFullPath((Join-Path (Get-Location) $Destination))
if(Test-Path $root){throw 'Use a new output directory'}
$base=Join-Path $root 'SteamPipe'
$content=Join-Path $base 'content'
$scripts=Join-Path $base 'scripts'
New-Item -ItemType Directory -Path $content,$scripts | Out-Null
Copy-Item .desktop-build/ZeroProtocol.exe $content
Copy-Item desktop/Play.txt $content
Get-Content public/NOTICE.txt,public/CANNON.txt,desktop/WebView2-LICENSE.txt | Set-Content (Join-Path $content 'ThirdParty.txt') -Encoding utf8
Copy-Item steam/README.md $base
Copy-Item steam/Configure.ps1,steam/app_build.template.vdf $scripts
Compress-Archive -Path "$content/*" -DestinationPath "$root/ZeroProtocol-Win64.zip"
Compress-Archive -Path "$base/*" -DestinationPath "$root/ZeroProtocol-SteamPipe.zip"
Copy-Item "$content/ZeroProtocol.exe" $root
Get-ChildItem $root -File | Get-FileHash | ForEach-Object { $_.Hash+'  '+(Split-Path $_.Path -Leaf) } | Set-Content "$root/SHA256.txt" -Encoding ascii
