package org.example.part2;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.nio.charset.StandardCharsets;
import java.util.Map;

import org.junit.jupiter.api.Test;

public class AppTest {

	@Test void testApp() throws Exception{
		try(var in=AppTest.class.getResourceAsStream("/test.txt")){
			var text=new String(in.readAllBytes(),StandardCharsets.UTF_8);
			var app=new App(text);
			System.out.println(app.getCoorMap().nodeToCoorMap);
			var result=app.projectAndCalculateCoor(
					7, 
					Map.of(1,new App.Coor(11,20),2,new App.Coor(10, 22),3,new App.Coor(12,20))
				);
				System.out.println(result);
			assertEquals(
				new App.Coor(12,22), 
				result
			);
		}
	}
}
