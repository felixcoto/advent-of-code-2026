package org.example;

import java.util.Map;

/**
 * KnownLocation
 */
public class KnownLocation implements Location {

	private String id;
	private int x;
	private int y;

	public KnownLocation(String id, int x, int y) {
		this.id = id;
		this.x = x;
		this.y = y;
	}

	@Override
	public String getId() {
		return id;
	}


	public Coor getCoor() {
		return new Coor(x, y);
	}

	@Override
	public String toString() {
		return "KnownLocation [id=" + id + ", x=" + x + ", y=" + y + "]";
	}



}
