package com.jumincho.beatingyesterday.core.testing

import com.jumincho.beatingyesterday.core.food.FoodSearchResult
import com.jumincho.beatingyesterday.core.food.FoodSearchService
import kotlinx.coroutines.CompletableDeferred

/**
 * Scriptable [FoodSearchService]. Set [result] to choose the answer; set [gate] to hold searches
 * in flight until it is completed.
 */
class FakeFoodSearchService(var result: FoodSearchResult = FoodSearchResult.Success(emptyList(), 0)) :
    FoodSearchService {

    /** Every query received, in order. */
    val queries = mutableListOf<String>()

    /** When set, searches suspend until it completes. */
    var gate: CompletableDeferred<Unit>? = null

    override suspend fun search(query: String): FoodSearchResult {
        queries += query
        gate?.await()
        return result
    }
}
