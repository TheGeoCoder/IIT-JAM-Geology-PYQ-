#Requires -Version 7.4
param([string[]]$Path)
$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot

function Get-QuestionTextKey([string]$Text) {
    return ($Text.Normalize().Trim() -replace '\s+', ' ').ToLowerInvariant()
}

function Test-AnswerVariants($Question) {
    if ($Question.correctAnswer.award -eq 'all') { return }
    $answers = ,$Question.correctAnswer
    if ($null -ne $Question.alternativeAnswers) { $answers += $Question.alternativeAnswers }
    $seen = @{}
    foreach ($answer in $answers) {
        if ($Question.type -eq 'NAT') {
            if ($answer.min -gt $answer.max) { throw "Reversed answer range for $($Question.id)" }
            $key = "$($answer.min):$($answer.max)"
        } else {
            # Each MSQ selection is an unordered set, including a one-letter selection.
            $key = ($answer | Sort-Object) -join ''
        }
        if ($seen.ContainsKey($key)) { throw "Repeated answer for $($Question.id)" }
        $seen[$key] = $true
    }
}

function Test-QuestionBank([string[]]$Files, [string]$Schema = "questions") {
    $ids = @{}
    $content = @{}
    foreach ($file in $Files) {
        $json = Get-Content -LiteralPath $file -Raw -Encoding utf8
        try {
            if (!(Test-Json -Json $json -SchemaFile "$root/DATA/$Schema.schema.json")) {
                throw "Invalid JSON"
            }
        } catch { throw "Schema check failed in $file — $_" }
        $questions = ConvertFrom-Json -InputObject $json -NoEnumerate
        foreach ($q in $questions) {
            $expected = "jam-gg-{0}-{1:D3}" -f [int]$q.year, [int]$q.questionNumber
            if ($q.id -cne $expected) { throw "Expected $expected in $file, found $($q.id)" }
            if ($ids.ContainsKey($q.id)) { throw "Duplicate ID $($q.id) in $file and $($ids[$q.id])" }
            $ids[$q.id] = $file
            Test-AnswerVariants $q

            $imageHash = ''
            if ($q.hasImage) {
                $image = "$root/public$($q.imageUrl)"
                if (!(Test-Path -LiteralPath $image -PathType Leaf)) { throw "Missing image for $($q.id)" }
                $imageHash = (Get-FileHash -LiteralPath $image -Algorithm SHA256).Hash
            }
            # Compare content independently of IDs, answer keys and option order.
            $choices = @()
            if ($null -ne $q.options) {
                $choices = @($q.options.PSObject.Properties | ForEach-Object {
                    Get-QuestionTextKey $_.Value
                } | Sort-Object -CaseSensitive)
            }
            $signature = ConvertTo-Json -Compress -InputObject @(
                (Get-QuestionTextKey $q.questionText), $choices, $imageHash
            )
            if ($content.ContainsKey($signature)) {
                throw "Duplicate content for $($q.id) in $file and $($content[$signature]). Review both sources."
            }
            $content[$signature] = "$($q.id) in $file"
        }
    }
    Write-Output "Validated $($ids.Count) unique questions across $($Files.Count) file(s)."
}

if ($Path) {
    Test-QuestionBank $Path
} else {
    # The sample is a demonstration subset and can overlap a full paper.
    Test-QuestionBank "$root/DATA/questions.sample.json"
    $bank = @(Get-ChildItem -LiteralPath "$root/DATA/questions" -Recurse -File -Filter '*.json')
    if ($bank.Count) { Test-QuestionBank $bank.FullName }
    $practice = @(Get-ChildItem -LiteralPath "$root/DATA/practice" -Recurse -File -Filter '*.json')
    if ($practice.Count) { Test-QuestionBank $practice.FullName "practice" }
}

