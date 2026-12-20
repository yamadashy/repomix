plugins {
    kotlin("jvm") version "2.2.0"
}

repositories {
    mavenCentral()
}

dependencies {
    implementation("org.example:core:1.0")
    testImplementation(kotlin("test"))
    implementation(
        "org.example:multiline:2.0"
    )
}

tasks.register("hello", { println("hidden") })

run outer@ {
    println("labeled")
}

tasks.test {
    useJUnitPlatform()
}
