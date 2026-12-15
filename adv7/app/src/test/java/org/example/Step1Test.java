package org.example;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.Test;

public class Step1Test {
	@Test void test(){
		var text="""
		A is at 10606,13707
		B is +17,-161 from A
		C is -91,+60 from D
		E is at 10379,13888
		G is +0,-0 from H
		SHOVEL is between F and C
		F is at 9960,13817
		D is between E and B""";
		assertEquals(new Coor(10185,13797), Step1.findShovel(text));
	}
}
