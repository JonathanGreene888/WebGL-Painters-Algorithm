import { initPainterBuffers } from "./painter-initialize-buffers.js";

// Camera settings: where the viewer is, what they are looking at, and which way is up.
const eye = window.vec3(0.0, 0.0, 2.0);
const at = window.vec3(0.0, 0.0, 0.0);
const up = window.vec3(0.0, 1.0, 0.0);

// The visible area for the scene. These values define the size of the viewing box.
const left = -1.5;
const right = 1.5;
const bottom = -1.5;
const top = 1.5;
const near = 0.1;
const far = 10.0;

function compareByDepth(left, right) {
  // The painter algorithm draws from back to front.
  // Smaller depth values are farther away, so they should be drawn first.
  if (left.depth < right.depth) return -1;
  if (left.depth > right.depth) return 1;
  return 0;
}

function main() {
  const canvas = document.querySelector("#gl-canvas");

  if (!canvas) {
    console.error("Canvas element was not found.");
    return;
  }

  const gl = canvas.getContext("webgl2");

  if (!gl) {
    alert("WebGL 2.0 is not supported by this browser.");
    return;
  }

  // The vertex shader tells WebGL where each point should go on the screen.
  const vertexShaderSource = `#version 300 es
    in vec4 aPosition;
    in vec4 aColor;
    out vec4 vColor;
    uniform mat4 uModelViewMatrix;
    uniform mat4 uProjectionMatrix;

    void main() {
      vColor = aColor;
      gl_Position = uProjectionMatrix * uModelViewMatrix * aPosition;
    }
  `;

  // The fragment shader tells WebGL what color each pixel should be.
  const fragmentShaderSource = `#version 300 es
    precision mediump float;
    in vec4 vColor;
    out vec4 fColor;

    void main() {
      fColor = vColor;
    }
  `;

  // Build the shader program from the two shader sources.
  const shaderProgram = initShaders(gl, vertexShaderSource, fragmentShaderSource);

  // Store the shader locations so we can send data to them later.
  const programInfo = {
    program: shaderProgram,
    attribLocations: {
      position: gl.getAttribLocation(shaderProgram, "aPosition"),
      color: gl.getAttribLocation(shaderProgram, "aColor"),
    },
    uniformLocations: {
      projectionMatrix: gl.getUniformLocation(shaderProgram, "uProjectionMatrix"),
      modelViewMatrix: gl.getUniformLocation(shaderProgram, "uModelViewMatrix"),
    },
  };

  // Create the rectangle data and WebGL buffers for drawing.
  const { polygons } = initPainterBuffers(gl);

  function render() {
    // Clear the screen before drawing the next frame.
    gl.clearColor(0.05, 0.05, 0.05, 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);

    // Draw the shapes from back to front so the closest one appears on top.
    const sortedPolygons = [...polygons].sort(compareByDepth);
    const modelViewMatrix = window.lookAt(eye, at, up);
    const projectionMatrix = window.ortho(left, right, bottom, top, near, far);

    gl.useProgram(programInfo.program);

    // Send the camera and projection matrices to the shader.
    gl.uniformMatrix4fv(programInfo.uniformLocations.modelViewMatrix, false, window.flatten(modelViewMatrix));
    gl.uniformMatrix4fv(programInfo.uniformLocations.projectionMatrix, false, window.flatten(projectionMatrix));

    // Draw each rectangle using its own buffer data.
    for (const polygon of sortedPolygons) {
      gl.bindBuffer(gl.ARRAY_BUFFER, polygon.positionBuffer);
      gl.vertexAttribPointer(programInfo.attribLocations.position, 4, gl.FLOAT, false, 0, 0);
      gl.enableVertexAttribArray(programInfo.attribLocations.position);

      gl.bindBuffer(gl.ARRAY_BUFFER, polygon.colorBuffer);
      gl.vertexAttribPointer(programInfo.attribLocations.color, 4, gl.FLOAT, false, 0, 0);
      gl.enableVertexAttribArray(programInfo.attribLocations.color);

      gl.drawArrays(gl.TRIANGLES, 0, polygon.numVertices);
    }

    // Keep redrawing the scene so it stays animated.
    requestAnimationFrame(render);
  }

  render();
}

window.addEventListener("load", main);
