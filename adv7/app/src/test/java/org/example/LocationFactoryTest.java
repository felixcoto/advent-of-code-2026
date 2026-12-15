package org.example;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.Test;

public class LocationFactoryTest {
	@Test void testIsLocation(){
		var location=LocationFactory.parse("A is at 10606,13707");

		assertEquals("A",location.getId());
		assertEquals(new Coor(10606,13707),((KnownLocation) location).getCoor());
	}
}
