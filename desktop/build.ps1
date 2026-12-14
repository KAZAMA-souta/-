param([string]$SdkZip)
$ErrorActionPreference="Stop"
Set-Location (Split-Path $PSScriptRoot)
$build=Join-Path (Get-Location) '.desktop-build'
New-Item -ItemType Directory -Force -Path $build | Out-Null
if (!$SdkZip){
 $SdkZip=Join-Path $build "sdk.zip"
 if (!(Test-Path $SdkZip)){
 Invoke-WebRequest "https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/1.0.4370.26/microsoft.web.webview2.1.0.4370.26.nupkg" -OutFile $SdkZip
 }
}
if ((Get-FileHash $SdkZip).Hash -ne '1C0DACAC84B70109B3FD42F90C53A0BA942ABC3A87590D7A4E0CCD86E4A06CF4'){throw "Unexpected WebView2 SDK checksum"}
$sdk=Join-Path $build 'sdk'
Expand-Archive -LiteralPath $SdkZip -DestinationPath $sdk -Force
if (!(Test-Path 'dist/index.html')){throw 'Build dist first'}
$csc="$env:WINDIR\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
$out=Join-Path $build "ZeroProtocol.exe"
$opts=@("/nologo","/optimize+","/target:winexe","/platform:x64","/codepage:65001","/win32icon:desktop\Game.ico","/out:$out","/reference:System.Windows.Forms.dll","/reference:System.Drawing.dll","/resource:$sdk\runtimes\win-x64\native\WebView2Loader.dll,WebView2Loader.dll")
foreach ($lib in @('Microsoft.Web.WebView2.Core.dll','Microsoft.Web.WebView2.WinForms.dll')){
 $opts+="/reference:$sdk\lib\net462\$lib"
 $opts+="/resource:$sdk\lib\net462\$lib,$lib"
}
$dist=(Resolve-Path 'dist').Path
foreach ($file in (Get-ChildItem $dist -Recurse -File)){
 $key=$file.FullName.Substring($dist.Length+1).Replace('\','/')
 $opts+="/resource:$($file.FullName),game/$key"
}
$opts+='/resource:desktop\WebView2-LICENSE.txt,WebView2-LICENSE.txt'
& $csc @opts desktop\Game.cs
if ($LASTEXITCODE -ne 0){throw 'C# compilation failed'}
Get-FileHash $out
