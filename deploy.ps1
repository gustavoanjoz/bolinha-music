param(
  [string]$Server,
  [string]$Key,
  [switch]$Activate,
  [switch]$CheckOnly
)
$ErrorActionPreference='Stop'
Push-Location $PSScriptRoot
try {
  $files=@('Dockerfile','.dockerignore','install.sh','package.json','package-lock.json','bot.mjs','check.mjs','voice.mjs','session.mjs','spotify.mjs','session.test.mjs','spotify.test.mjs','youtube.mjs','youtube.test.mjs','library.mjs','library.test.mjs')
  foreach($file in $files){if(!(Test-Path -LiteralPath $file -PathType Leaf)){throw "Missing $file"}}
  node --test
  if($LASTEXITCODE){throw 'Tests failed'}
  if($CheckOnly){return}
  if($Server -notmatch '^[a-zA-Z0-9][a-zA-Z0-9.-]*$' -or !(Test-Path -LiteralPath $Key -PathType Leaf)){throw 'Specify -Server and -Key'}
  $target="ubuntu@$Server"
  $opts=@('-i',$Key,'-o','IdentitiesOnly=yes')
  ssh @opts $target 'umask 077 && mkdir -p ~/bolinha-music && chmod 700 ~/bolinha-music'
  if($LASTEXITCODE){throw 'SSH failed'}
  scp @opts @files "${target}:bolinha-music/"
  if($LASTEXITCODE){throw 'Upload failed'}
  if($Activate){
    if(Get-CimInstance Win32_Process -Filter "Name='node.exe'" | Where-Object {$_.CommandLine -match '(^|[ /\\])bot\.mjs( |$)'}){
      throw 'Local bot.mjs detected. Stop the local music bot before switching to the VPS.'
    }
    $lines=Get-Content -LiteralPath .env
    if($lines.Count -ne 6 -or ($lines | Where-Object {$_ -notmatch '^(DISCORD_(APPLICATION_ID|TOKEN|GUILD_ID|CHANNEL_ID)|SPOTIFY_CLIENT_(ID|SECRET))=[a-zA-Z0-9_.-]+$'})){throw 'Check music .env'}
    scp @opts .env "${target}:bolinha-music/.env"
    if($LASTEXITCODE){throw 'Credentials upload failed'}
    ssh @opts $target 'sh ~/bolinha-music/install.sh activate'
  }else{
    ssh @opts $target 'sh ~/bolinha-music/install.sh'
  }
  if($LASTEXITCODE){throw 'Installation failed'}
}finally{Pop-Location}
