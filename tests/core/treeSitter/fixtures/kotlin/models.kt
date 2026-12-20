package example

import kotlin.math.abs

/** Public API */
sealed class Result {
    data class Success(
        val value: Int,
        val message: String
    ) : Result()

    object Failure : Result()
}

interface Reader {
    fun read(key: String): Result
}

enum class Mode {
    FAST { override fun label() = "hidden" },
    SAFE;

    open fun label() = name
}

class Store : Reader {
    constructor(seed: Int) : this() {
        println(seed)
    }

    companion object {
        const val DEFAULT = "fallback"
        fun create(): Store = Store()
    }

    override fun read(
        key: String
    ): Result {
        val internal = key.length
        return Result.Success(internal, key)
    }
}

val (host, port) = "localhost" to 8080

val transform: (Int) -> Int = { number ->
    abs(number)
}

fun String.normalize(): String = trim()
fun main() {
    println("hidden")
}
