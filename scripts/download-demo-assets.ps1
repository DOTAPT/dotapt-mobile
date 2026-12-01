$ErrorActionPreference = 'Stop'
$assetRoot = Join-Path $PSScriptRoot '../src/assets/images'
$heroes = @('antimage', 'axe', 'bane', 'bloodseeker', 'crystal_maiden', 'drow_ranger', 'earthshaker', 'invoker', 'juggernaut', 'lina', 'mirana', 'pudge', 'doom_bringer', 'night_stalker', 'legion_commander', 'abyssal_underlord', 'nevermore', 'spectre')
$items = @('boots', 'witch_blade', 'hand_of_midas', 'force_staff', 'ultimate_scepter', 'orchid')
$abilities = @('invoker_quas', 'invoker_wex', 'invoker_exort', 'invoker_invoke')
foreach ($group in @(@{name='heroes'; values=$heroes}, @{name='items'; values=$items}, @{name='abilities'; values=$abilities})) {
    $target = Join-Path $assetRoot $group.name
    New-Item -ItemType Directory -Force $target | Out-Null
    foreach ($asset in $group.values) {
        $url = "https://cdn.cloudflare.steamstatic.com/apps/dota2/images/dota_react/$($group.name)/$asset.png"
        Invoke-WebRequest -Uri $url -OutFile (Join-Path $target "$asset.png")
    }
    Write-Output "$($group.name): $($group.values.Count) assets"
}
