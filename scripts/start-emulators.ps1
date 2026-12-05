$emulatorPorts = @(4000, 4400, 4500, 8080, 9099, 9199)
$pidsToStop = $emulatorPorts |
  ForEach-Object {
    Get-NetTCPConnection -LocalPort $_ -ErrorAction SilentlyContinue |
      Select-Object -ExpandProperty OwningProcess
  } |
  Where-Object { $_ -and $_ -ne 0 } |
  Select-Object -Unique

foreach ($procId in $pidsToStop) {
  Stop-Process -Id $procId -Force -ErrorAction SilentlyContinue
}

Start-Sleep -Milliseconds 500

$jdk21 = @(
  Get-ChildItem "C:\Program Files\Eclipse Adoptium\jdk-21*" -ErrorAction SilentlyContinue
  Get-ChildItem "C:\Program Files\Java\jdk-21*" -ErrorAction SilentlyContinue
  Get-ChildItem "$env:USERPROFILE\.jdks\*21*" -ErrorAction SilentlyContinue
) | Select-Object -First 1 -ExpandProperty FullName

if ($jdk21) {
  $env:JAVA_HOME = $jdk21
  $env:PATH = "$jdk21\bin;$env:PATH"
}

firebase emulators:start --only auth,firestore,storage
