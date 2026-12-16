# Visual direction

User direction: use openly licensed or public-domain imagery for all 2D scenic artwork, collage elements, and textures. Do not draw substitute landscapes, clouds, water, or decorative illustrations with CSS/SVG, and do not generate replacement artwork. Keep the original sources, creators, licenses, and modifications in `public/assets/ATTRIBUTION.md`.

The interface should feel like Frutiger Aero / Aqua: saturated natural photography, glossy aqua, silver, light, and rounded liquid glass with visible thickness, curved bevels, refraction, and reflections. Popouts are floating 3D glass objects. Avoid the large opaque cards, flat outlines, tiny status labels, and dashboard conventions associated with modern startup sites.

Procedural 3D geometry and material shaders are appropriate for glass and environmental effects. Keep controls and text in accessible HTML; provide a simpler glass treatment for mobile, reduced motion, or unavailable WebGL. Only animate on interaction and pause when hidden.

Latest direction: the desktop experience is one continuous 3D world. A textured green coastline and actual water plane are visible together in Home. Native scrolling lowers a perspective camera through that same plane. Never substitute photo wipes or crossfades for the descent. All eight sections have their own depth stages; open water remains bottomless until the final Engineering Playground stage, where the seabed becomes visible.

Prefer royalty-free / CC0 photography and textures wherever suitable. The sky is a photographed HDR environment; grass and sand are CC0 photographic textures on real terrain. Use real 3D glass, project capsules, geometric project emblems, fish, gears, and skill nodes. Project emblems are generic geometric representations, not exact hardware depictions or substitute project photographs.

Glass responds to direct pointer input with up to 3° of tilt per axis and returns to level on pointer exit. This small, user-controlled response remains available with reduced motion; reduced motion disables automatic water, fish, and ornament animation. Mobile uses lower geometry counts, static rendering on scroll/input, CSS glass, and no expensive transmission passes.
