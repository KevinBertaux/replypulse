$projectRoot = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$escapedRoot = [Regex]::Escape($projectRoot)
$ports = 3001, 5173, 4173

$portTargets = @(Get-NetTCPConnection -State Listen -ErrorAction SilentlyContinue | Where-Object {
    $_.LocalPort -in $ports
} | Select-Object -ExpandProperty OwningProcess -Unique)

$processTargets = @(Get-CimInstance Win32_Process | Where-Object {
    $_.Name -in @('node.exe', 'cmd.exe') -and
    $_.CommandLine -and
    (
        $_.CommandLine -match $escapedRoot -or
        $_.CommandLine -match 'server/index\.js' -or
        $_.CommandLine -match 'npm run dev' -or
        $_.CommandLine -match 'vite --host 0\.0\.0\.0'
    )
} | Select-Object -ExpandProperty ProcessId -Unique)

$targets = ($portTargets + $processTargets) | Sort-Object -Unique

if (-not $targets) {
    Write-Output "No ReplyPulse dev processes found."
    exit 0
}

$targets | ForEach-Object {
    try {
        $process = Get-Process -Id $_ -ErrorAction Stop
        Stop-Process -Id $_ -Force -ErrorAction Stop
        Write-Output "Stopped PID $($_) - $($process.ProcessName)"
    } catch {
        Write-Warning "Failed to stop PID $($_): $($_.Exception.Message)"
    }
}
