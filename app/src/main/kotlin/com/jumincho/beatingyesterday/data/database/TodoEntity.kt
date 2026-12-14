package com.jumincho.beatingyesterday.data.database

import androidx.room.ColumnInfo
import androidx.room.Entity
import androidx.room.Index
import androidx.room.PrimaryKey
import java.time.LocalDate

/** Row of the `todos` table. */
@Entity(tableName = "todos", indices = [Index("created_on"), Index("completed_on")])
data class TodoEntity(
    @PrimaryKey(autoGenerate = true) val id: Long = 0,
    val title: String,
    @ColumnInfo(name = "created_on") val createdOn: LocalDate,
    @ColumnInfo(name = "completed_on") val completedOn: LocalDate?,
)
