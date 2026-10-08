package com.jumincho.beatingyesterday.data.database

import androidx.room.Entity
import androidx.room.Index
import androidx.room.PrimaryKey
import com.jumincho.beatingyesterday.core.meal.MealType
import java.time.LocalDate

/** Row of the `meals` table. */
@Entity(tableName = "meals", indices = [Index("date")])
data class MealEntity(
    @PrimaryKey(autoGenerate = true) val id: Long = 0,
    val date: LocalDate,
    val type: MealType,
    val name: String,
    val kcal: Int,
)
