package org.example;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.Test;

public class Part1Test {
    @Test
    void testProcessBarcode() {
        assertEquals(3, new Part1().processBarcode("rgbrgbrgbr"));
    }

    @Test
    void testProcessBarcodeOOM() {
        assertEquals(5, new Part1().processBarcode("ov?bb?"));
    }

    @Test 
    void testProcessBarcode3() {
        assertEquals(2, new Part1().processBarcode("?g??o"));
    }

    @Test 
    void testProcessBarcode4() {
        assertEquals(4, new Part1().processBarcode("??bg?v??"));
    }
    @Test 
    void testProcessBarcode5() {
        assertEquals(5, new Part1().processBarcode("o??v???y"));
    }
    
    @Test 
    void testProcessFile5() {
        var content="""
        rgbrgbrgbr
        ?rv
        o??v???y
        ??bg?v??
        ??b?????
        ???
        """;
        assertEquals(16, new Part1().execute(content));
    }
    

}
