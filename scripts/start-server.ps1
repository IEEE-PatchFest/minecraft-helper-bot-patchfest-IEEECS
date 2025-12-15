param(
  [string]$ServerDir = ".\server",
  [string]$Jar = "server.jar",
  [string]$Xmx = "1G",
  [string]$Xms = "1G"
)

# Load .env (if present) and set environment variables for this process
$envFile = Join-Path -Path (Get-Location) -ChildPath ".env"
if (Test-Path $envFile) {
  Get-Content $envFile | ForEach-Object {
    if ($_ -match '^\s*([^#=]+)=(.*)$') {
      $k = $matches[1].Trim(); $v = $matches[2].Trim();
      if (-not [string]::IsNullOrEmpty($k)) { $env:$k = $v }
    }
  }
}

$javaHome = $env:JAVA_HOME
if ($javaHome) {
  $javaExe = Join-Path $javaHome "bin\java.exe"
  if (-not (Test-Path $javaExe)) { Write-Host "JAVA_HOME set but java.exe not found at $javaExe. Falling back to 'java' in PATH."; $javaExe = "java" }
} else {
  Write-Host "JAVA_HOME not set. Using 'java' from PATH.";
  $javaExe = "java"
}

$fullServerDir = Resolve-Path $ServerDir
Set-Location $fullServerDir

Write-Host "Starting server with $javaExe (Xmx=$Xmx Xms=$Xms) in $fullServerDir"
& $javaExe -Xmx$Xmx -Xms$Xms -jar $Jar nogui
