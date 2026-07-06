function initPainterBuffers(gl) {
  // This will hold the finished polygon data
  // that can be drawn by the main script.
  const polygons = [];

  // Each item describes one rectangle: 
  // where it is, how deep it is, 
  // and what color it should be.
  const polygonDefinitions = [
    {
      name: "Back rectangle",
      depth: -0.8,
      color: [0.9, 0.2, 0.2, 1.0],
      points: [
        vec4(-0.8, -0.8, -0.8, 1.0),
        vec4(0.8, -0.8, -0.8, 1.0),
        vec4(0.8, 0.8, -0.8, 1.0),
        vec4(-0.8, 0.8, -0.8, 1.0),
      ],
    },
    {
      name: "Middle rectangle",
      depth: -0.3,
      color: [0.2, 0.8, 0.2, 1.0],
      points: [
        vec4(-0.6, -0.6, -0.3, 1.0),
        vec4(0.6, -0.6, -0.3, 1.0),
        vec4(0.6, 0.6, -0.3, 1.0),
        vec4(-0.6, 0.6, -0.3, 1.0),
      ],
    },
    {
      name: "Front rectangle",
      depth: 0.1,
      color: [0.2, 0.2, 0.9, 1.0],
      points: [
        vec4(-0.4, -0.4, 0.1, 1.0),
        vec4(0.4, -0.4, 0.1, 1.0),
        vec4(0.4, 0.4, 0.1, 1.0),
        vec4(-0.4, 0.4, 0.1, 1.0),
      ],
    },
  ];

  // Turn a rectangle into triangle data that 
  // WebGL can render.
  function createPolygonBuffer(points, color) {
    const positionBuffer = gl.createBuffer();
    const colorBuffer = gl.createBuffer();
    const trianglePoints = [];
    const triangleColors = [];
    const [p0, p1, p2, p3] = points;

    // Add one triangle to the list of points and colors.
    function addTriangle(a, b, c) {
      trianglePoints.push(a[0], a[1], a[2], a[3]);
      trianglePoints.push(b[0], b[1], b[2], b[3]);
      trianglePoints.push(c[0], c[1], c[2], c[3]);

      for (let i = 0; i < 3; i++) {
        triangleColors.push(color[0], color[1], color[2], color[3]);
      }
    }

    // Split the rectangle into two triangles.
    addTriangle(p0, p1, p2);
    addTriangle(p0, p2, p3);

    // Send the triangle positions to the GPU.
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(trianglePoints), gl.STATIC_DRAW);

    // Send the triangle colors to the GPU.
    gl.bindBuffer(gl.ARRAY_BUFFER, colorBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(triangleColors), gl.STATIC_DRAW);

    return {
      positionBuffer,
      colorBuffer,
      numVertices: trianglePoints.length / 4,
    };
  }

  // Build a buffer for each rectangle and save it for drawing.
  for (const polygonDefinition of polygonDefinitions) {
    const buffers = createPolygonBuffer(polygonDefinition.points, polygonDefinition.color);

    polygons.push({
      name: polygonDefinition.name,
      depth: polygonDefinition.depth,
      ...buffers,
    });
  }

  return { polygons };
}

export { initPainterBuffers };
