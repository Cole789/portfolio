# Visual direction

User direction: use openly licensed or public-domain imagery for all 2D scenic artwork, collage elements, and textures. Do not draw substitute landscapes, clouds, water, or decorative illustrations with CSS/SVG, and do not generate replacement artwork. Keep the original sources, creators, licenses, and modifications in `public/assets/ATTRIBUTION.md`.

The interface should feel like Frutiger Aero / Aqua: saturated natural photography, glossy aqua, silver, light, and rounded liquid glass with visible thickness, curved bevels, refraction, and reflections. Popouts are floating 3D glass objects. Avoid the large opaque cards, flat outlines, tiny status labels, and dashboard conventions associated with modern startup sites.

Procedural 3D geometry and material shaders are appropriate for glass and environmental effects. Keep controls and text in accessible HTML; provide a simpler glass treatment for mobile, reduced motion, or unavailable WebGL. Only animate on interaction and pause when hidden.

Latest refinement: slightly more vibrant green photography; a native-scroll descent through the water surface into licensed underwater photography; glass tilts gently toward the cursor only while hovered (maximum 1.2° per axis), returning to level on pointer exit. Reduced motion keeps glass static and removes waterline distortion.
