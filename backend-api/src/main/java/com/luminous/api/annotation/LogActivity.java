package com.luminous.api.annotation;

import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

@Target(ElementType.METHOD)
@Retention(RetentionPolicy.RUNTIME)
public @interface LogActivity {
    String action() default "UNKNOWN"; // Ví dụ: CREATE, UPDATE, DELETE
    String entity() default "UNKNOWN"; // Ví dụ: Product, Category, User
}
