if(NOT TARGET hermes-engine::hermesvm)
add_library(hermes-engine::hermesvm SHARED IMPORTED)
set_target_properties(hermes-engine::hermesvm PROPERTIES
    IMPORTED_LOCATION "C:/Users/HP Pavilion GL/.gradle/caches/9.4.1/transforms/3424d0ed78fd0cc14e70d726e1f92c20/transformed/hermes-android-260318099.0.9-release/prefab/modules/hermesvm/libs/android.armeabi-v7a/libhermesvm.so"
    INTERFACE_INCLUDE_DIRECTORIES "C:/Users/HP Pavilion GL/.gradle/caches/9.4.1/transforms/3424d0ed78fd0cc14e70d726e1f92c20/transformed/hermes-android-260318099.0.9-release/prefab/modules/hermesvm/include"
    INTERFACE_LINK_LIBRARIES ""
)
endif()

