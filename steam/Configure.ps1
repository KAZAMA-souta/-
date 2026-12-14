param(
 [Parameter(Mandatory=$true)][ValidatePattern('^[1-9][0-9]*$')][string]$AppID,
 [Parameter(Mandatory=$true)][ValidatePattern('^[1-9][0-9]*$')][string]$DepotID
)
$ErrorActionPreference='Stop'
if (!(Test-Path (Join-Path $PSScriptRoot '../content/ZeroProtocol.exe'))){throw 'No content/ZeroProtocol.exe'}
$tpl=Get-Content (Join-Path $PSScriptRoot 'app_build.template.vdf') -Raw
foreach($mode in @('preview','upload')){
 $file=Join-Path $PSScriptRoot ("app_build_"+$mode+".vdf")
 $flag=if($mode -eq 'preview'){'1'}else{'0'}
 $text=$tpl.Replace('__APPID__',$AppID).Replace('__DEPOTID__',$DepotID).Replace('__PREVIEW__',$flag)
 [IO.File]::WriteAllText($file,$text,[Text.UTF8Encoding]::new($false))
 Write-Output $file
}
