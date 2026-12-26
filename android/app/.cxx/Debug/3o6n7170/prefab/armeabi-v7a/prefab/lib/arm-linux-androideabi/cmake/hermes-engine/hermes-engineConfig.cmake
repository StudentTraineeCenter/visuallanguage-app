if(NOT TARGET hermes-engine::hermesvm)
add_library(hermes-engine::hermesvm SHARED IMPORTED)
set_target_properties(hermes-engine::hermesvm PROPERTIES
    IMPORTED_LOCATION "C:/Users/HP Pavilion GL/.gradle/caches/9.4.1/transforms/71f8248359a7fefbfa863d9860ad021e/transformed/hermes-android-260318099.0.9-debug/prefab/modules/hermesvm/libs/android.armeabi-v7a/libhermesvm.so"
    INTERFACE_INCLUDE_DIRECTORIES "C:/Users/HP Pavilion GL/.gradle/caches/9.4.1/transforms/71f8248359a7fefbfa863d9860ad021e/transformed/hermes-android-260318099.0.9-debug/prefab/modules/hermesvm/include"
    INTERFACE_LINK_LIBRARIES ""
)
endif()

