package org.example;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.Test;

public class Part2bTest {
    @Test
    void testProcessBarcode() {
        assertEquals(3, new Part2b().processBarcode("rgbrgbrgbr"));
    }

    @Test
    void testProcessBarcodeOOM() {
        assertEquals(5, new Part2b().processBarcode("ov?bb?"));
    }

    @Test 
    void testProcessBarcode3() {
        assertEquals(2, new Part2b().processBarcode("?g??o"));
    }

    @Test 
    void testProcessBarcode4() {
        assertEquals(4, new Part2b().processBarcode("??bg?v??"));
    }
    @Test 
    void testProcessBarcode5() {
        assertEquals(5, new Part2b().processBarcode("o??v???y"));
    }
    
    
    

}
