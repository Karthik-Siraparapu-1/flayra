/**
 * Advanced Spatial Partitioning + Accurate Haversine Distance (Elite DSA)
 * Global coverage with fast Quadtree pruning and exact great-circle sorting.
 */

class Point {
  constructor(x, y, data) {
    this.x = x; // longitude
    this.y = y; // latitude
    this.userData = data;
  }
}

class Boundary {
  constructor(x, y, w, h) {
    this.x = x; // center lng
    this.y = y; // center lat
    this.w = w; // half-width
    this.h = h; // half-height
  }

  contains(point) {
    return (
      point.x >= this.x - this.w &&
      point.x <= this.x + this.w &&
      point.y >= this.y - this.h &&
      point.y <= this.y + this.h
    );
  }

  intersects(range) {
    return !(
      range.x - range.w > this.x + this.w ||
      range.x + range.w < this.x - this.w ||
      range.y - range.h > this.y + this.h ||
      range.y + range.h < this.y - this.h
    );
  }
}

class Quadtree {
  constructor(boundary, capacity) {
    this.boundary = boundary;
    this.capacity = capacity;
    this.points = [];
    this.divided = false;
  }

  subdivide() {
    const { x, y, w, h } = this.boundary;
    this.northwest = new Quadtree(new Boundary(x - w / 2, y + h / 2, w / 2, h / 2), this.capacity);
    this.northeast = new Quadtree(new Boundary(x + w / 2, y + h / 2, w / 2, h / 2), this.capacity);
    this.southwest = new Quadtree(new Boundary(x - w / 2, y - h / 2, w / 2, h / 2), this.capacity);
    this.southeast = new Quadtree(new Boundary(x + w / 2, y - h / 2, w / 2, h / 2), this.capacity);
    this.divided = true;
  }

  insert(point) {
    if (!this.boundary.contains(point)) return false;

    if (this.points.length < this.capacity) {
      this.points.push(point);
      return true;
    }

    if (!this.divided) this.subdivide();

    return (
      this.northwest.insert(point) ||
      this.northeast.insert(point) ||
      this.southwest.insert(point) ||
      this.southeast.insert(point)
    );
  }

  query(range, found = []) {
    if (!this.boundary.intersects(range)) return found;

    for (let i = 0; i < this.points.length; i += 1) {
      const p = this.points[i];
      if (range.contains(p)) found.push(p);
    }

    if (this.divided) {
      this.northwest.query(range, found);
      this.northeast.query(range, found);
      this.southwest.query(range, found);
      this.southeast.query(range, found);
    }

    return found;
  }
}

const EARTH_RADIUS_M = 6371000;
const toRad = (deg) => (deg * Math.PI) / 180;

/**
 * Exact Haversine distance in meters between two [lng, lat] pairs.
 */
exports.getDistanceMeters = (lng1, lat1, lng2, lat2) => {
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

// Worldwide bounding box so every campus globally is indexed accurately
const WorldBoundary = new Boundary(0, 0, 180, 90);
let campusQT = new Quadtree(WorldBoundary, 12);

exports.insertUser = (userId, lng, lat, userData) => {
  if (typeof lng !== 'number' || typeof lat !== 'number') return false;
  if (lng === 0 && lat === 0) return false;
  return campusQT.insert(new Point(lng, lat, { userId, ...userData }));
};

/**
 * Fast quadtree candidate fetch + optional exact Haversine distance sort.
 */
exports.queryNearby = (lng, lat, radiusLng, radiusLat) => {
  const range = new Boundary(lng, lat, radiusLng, radiusLat);
  const candidates = campusQT.query(range);
  return candidates
    .map((p) => {
      p.distanceMeters = Math.round(exports.getDistanceMeters(lng, lat, p.x, p.y));
      return p;
    })
    .sort((a, b) => a.distanceMeters - b.distanceMeters);
};

exports.rebuildTree = (users = []) => {
  campusQT = new Quadtree(WorldBoundary, 12);
  let count = 0;
  for (let i = 0; i < users.length; i += 1) {
    const u = users[i];
    const coords = u?.location?.coordinates;
    if (Array.isArray(coords) && coords.length === 2) {
      if (exports.insertUser(u._id, coords[0], coords[1], { firstName: u.firstName, age: u.age })) {
        count += 1;
      }
    }
  }
  console.log(`[SPATIAL] Quadtree Rebuilt with ${count} students.`);
};
