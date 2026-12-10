package org.example.part2;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
public class AppPart2Test {
    @Test void test() throws Exception{
        try(var in=App.class.getResourceAsStream("/test.txt")){
            var text=new String(in.readAllBytes(), StandardCharsets.UTF_8);
            assertEquals(35332647, App.process(text));
        }
    }
}
