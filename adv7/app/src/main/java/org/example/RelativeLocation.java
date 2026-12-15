package org.example;

/**
 * RelativeLocation
 */
public class RelativeLocation implements Location {

	private String id;
	private int x;
	private int y;
	private String idRel;

	public RelativeLocation(String id, int x, int y, String idRel) {
		this.id = id;
		this.x = x;
		this.y = y;
		this.idRel = idRel;

	}

	public String getId() {
		return id;
	}

	public int getX() {
		return x;
	}

	public int getY() {
		return y;
	}

	public String getIdRel() {
		return idRel;
	}

	@Override
	public String toString() {
		return "RelativeLocation [id=" + id + ", x=" + x + ", y=" + y + ", idRel=" + idRel + "]";
	}



}
