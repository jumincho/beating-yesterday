package com.jumincho.beatingyesterday.core.spec

import com.jumincho.beatingyesterday.core.contest.Contest
import com.jumincho.beatingyesterday.core.contest.DailyRecord
import com.jumincho.beatingyesterday.core.contest.DailyTotals
import com.jumincho.beatingyesterday.core.contest.Scoreboard
import com.jumincho.beatingyesterday.core.health.HealthCalculator
import com.jumincho.beatingyesterday.core.profile.ActivityLevel
import com.jumincho.beatingyesterday.core.profile.ProfileDraft
import com.jumincho.beatingyesterday.core.profile.ProfileField
import com.jumincho.beatingyesterday.core.profile.ProfileValidationResult
import com.jumincho.beatingyesterday.core.profile.ProfileValidator
import com.jumincho.beatingyesterday.core.profile.Sex
import com.jumincho.beatingyesterday.core.profile.UserProfile
import com.jumincho.beatingyesterday.core.validation.FieldError
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.Json
import org.junit.jupiter.api.Assertions.assertEquals
import org.junit.jupiter.api.DynamicTest
import org.junit.jupiter.api.DynamicTest.dynamicTest
import org.junit.jupiter.api.TestFactory
import java.io.File
import java.time.LocalDate
import kotlin.time.Duration.Companion.seconds

/**
 * Runs the cases in `spec/rule-cases.json` against the real rules. The web demo's tests read the
 * same file, so a rule change that is not made in both places fails one of the two test suites.
 */
class SharedRuleCasesTest {

    private val cases: RuleCases = run {
        val path = requireNotNull(System.getProperty("rule.cases")) { "The rule.cases system property is not set." }
        json.decodeFromString(RuleCases.serializer(), File(path).readText())
    }

    @TestFactory
    fun health(): List<DynamicTest> = cases.health.map { case ->
        dynamicTest(case.name) {
            val profile = with(case.profile) {
                UserProfile(
                    name = "Player",
                    sex = Sex.valueOf(sex),
                    birthYear = birthYear,
                    heightCm = heightCm,
                    weightKg = weightKg,
                    activityLevel = ActivityLevel.valueOf(activityLevel),
                )
            }
            val metrics = HealthCalculator.metricsFor(profile, LocalDate.parse(case.date))
            assertEquals(
                case.expected,
                ExpectedHealth(
                    bmi = metrics.bmi,
                    bmiCategory = metrics.bmiCategory.name,
                    basalMetabolicRateKcal = metrics.basalMetabolicRateKcal,
                    totalDailyEnergyExpenditureKcal = metrics.totalDailyEnergyExpenditureKcal,
                    dailyTargetKcal = metrics.dailyTargetKcal,
                ),
            )
        }
    }

    @TestFactory
    fun contest(): List<DynamicTest> = cases.contest.map { case ->
        dynamicTest(case.name) {
            val today = LocalDate.of(2026, 12, 11)
            val yesterday = today.minusDays(1)
            val result = Contest.judge(case.today.toRecord(today), case.yesterday.toRecord(yesterday), case.target)
            assertEquals(
                case.expected,
                ExpectedContest(result.rounds.associate { it.round.name to it.outcome.name }, result.verdict.name),
            )
        }
    }

    @TestFactory
    fun scoreboard(): List<DynamicTest> = cases.scoreboard.map { case ->
        dynamicTest(case.name) {
            val days = case.days.mapKeys { (date, _) -> LocalDate.parse(date) }
            val totals = DailyTotals(
                intakeKcal = days.mapNotNullValues { it.intakeKcal },
                focusTime = days.mapNotNullValues { day -> day.focusSeconds?.seconds },
                tasksCompleted = days.mapNotNullValues { it.tasksCompleted },
            )
            val board = Scoreboard.calculate(LocalDate.parse(case.today), totals, case.target, case.historyDays)
            assertEquals(
                case.expected,
                ExpectedScoreboard(
                    todayVerdict = board.today.verdict.name,
                    streakDays = board.streakDays,
                    recentDays = board.recentDays.map { it.verdict.name },
                ),
            )
        }
    }

    @TestFactory
    fun profileValidation(): List<DynamicTest> = cases.profileValidation.map { case ->
        dynamicTest(case.name) {
            val draft = with(case.draft) {
                ProfileDraft(
                    name = name,
                    sex = sex?.let(Sex::valueOf),
                    birthYear = birthYear,
                    heightCm = heightCm,
                    weightKg = weightKg,
                    activityLevel = activityLevel?.let(ActivityLevel::valueOf),
                )
            }
            val actual = when (val result = ProfileValidator.validate(draft, LocalDate.parse(case.today))) {
                is ProfileValidationResult.Valid -> ExpectedValidation(valid = true)
                is ProfileValidationResult.Invalid -> ExpectedValidation(
                    valid = false,
                    errors = result.errors.entries.associate { (field, error) -> field.name to error.toSpec() },
                )
            }
            assertEquals(
                case.expected.copy(errors = case.expected.errors.orderedBy()),
                actual.copy(errors = actual.errors.orderedBy()),
            )
        }
    }

    private companion object {
        val json = Json { ignoreUnknownKeys = true }
    }

    private fun <V : Any> Map<LocalDate, SpecDay>.mapNotNullValues(value: (SpecDay) -> V?): Map<LocalDate, V> =
        mapNotNull { (date, day) -> value(day)?.let { date to it } }.toMap()

    private fun Map<String, SpecFieldError>?.orderedBy(): Map<String, SpecFieldError>? =
        this?.toSortedMap(compareBy { ProfileField.valueOf(it).ordinal })

    private fun FieldError.toSpec(): SpecFieldError = when (this) {
        FieldError.Required -> SpecFieldError("Required")
        FieldError.NotANumber -> SpecFieldError("NotANumber")
        is FieldError.TooLong -> SpecFieldError("TooLong", maxLength = maxLength)
        is FieldError.OutOfRange -> SpecFieldError("OutOfRange", min = min, max = max)
    }

    private fun SpecDay.toRecord(date: LocalDate) = DailyRecord(
        date = date,
        intakeKcal = intakeKcal,
        focusTime = (focusSeconds ?: 0).seconds,
        tasksCompleted = tasksCompleted ?: 0,
    )
}

@Serializable
private data class RuleCases(
    val health: List<HealthCase>,
    val contest: List<ContestCase>,
    val scoreboard: List<ScoreboardCase>,
    val profileValidation: List<ValidationCase>,
)

@Serializable
private data class SpecProfile(
    val sex: String,
    val birthYear: Int,
    val heightCm: Double,
    val weightKg: Double,
    val activityLevel: String,
)

@Serializable
private data class HealthCase(
    val name: String,
    val date: String,
    val profile: SpecProfile,
    val expected: ExpectedHealth,
)

@Serializable
private data class ExpectedHealth(
    val bmi: Double,
    val bmiCategory: String,
    val basalMetabolicRateKcal: Int,
    val totalDailyEnergyExpenditureKcal: Int,
    val dailyTargetKcal: Int,
)

@Serializable
private data class SpecDay(val intakeKcal: Int? = null, val focusSeconds: Long? = null, val tasksCompleted: Int? = null)

@Serializable
private data class ContestCase(
    val name: String,
    val target: Int?,
    val today: SpecDay,
    val yesterday: SpecDay,
    val expected: ExpectedContest,
)

@Serializable
private data class ExpectedContest(val rounds: Map<String, String>, val verdict: String)

@Serializable
private data class ScoreboardCase(
    val name: String,
    val today: String,
    val target: Int?,
    val historyDays: Int,
    val days: Map<String, SpecDay>,
    val expected: ExpectedScoreboard,
)

@Serializable
private data class ExpectedScoreboard(val todayVerdict: String, val streakDays: Int, val recentDays: List<String>)

@Serializable
private data class SpecDraft(
    val name: String,
    val sex: String?,
    val birthYear: String,
    val heightCm: String,
    val weightKg: String,
    val activityLevel: String?,
)

@Serializable
private data class ValidationCase(
    val name: String,
    val today: String,
    val draft: SpecDraft,
    val expected: ExpectedValidation,
)

@Serializable
private data class ExpectedValidation(val valid: Boolean, val errors: Map<String, SpecFieldError>? = null)

@Serializable
private data class SpecFieldError(
    val type: String,
    val maxLength: Int? = null,
    val min: Int? = null,
    val max: Int? = null,
)
