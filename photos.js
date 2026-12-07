/* =====================================================================
   YOUR PHOTOS — this is the ONLY file you edit to add or change photos.

   USE SQUARE (1:1) PHOTOS, e.g. 1200 x 1200. The whole site is laid out for squares.

   HOW TO ADD A PHOTO
     1. Copy the picture into the "images" folder (jpg, png or webp).
     2. Add ONE line below, in this shape:

          category | file name | name shown on the photo

        category  = marble, granite, tiles or sanitary
        file name = just the name, e.g.  marble-5.jpg   (a full web link also works)

        Tiles can have a 4th part, the 3D link:
          tiles | tile-9.jpg | Grey hall tiles | https://your-3d-link

   SEPARATE PHOTOS FOR "THE YARD" AND THE "COLLECTION IN MOTION" STREAM
        yard   | file name | caption          -> the 3 photos in "The yard" section (first 3 are used)
        stream | file name | name            -> the sliding stream (as many as you like, 6 to 8 is nice)
        stream-marble | file name | name     -> same, and also lights up "Marble" in the index under the stream
                                                (stream-granite, stream-tiles, stream-sanitary work too)
      These never appear in the Gallery. If you add none, the site picks from the gallery photos as before.

   NOTES
     - Order here = order on the site. To remove a photo, delete its line.
     - The first photo of each category is also the cover of its product card.
     - The "collection in motion" section and the About photos pick from
       these automatically, so there is nothing else to change.
     - Lines starting with # are ignored.1
   ===================================================================== */
window.PHOTOS = `
# ---- The yard (3 photos) : remove the # and use your own files ----
 
 yard | x2.jpg | Marble Yard
 yard | x1.jpg | Granite Yard
 yard | x3.jpg | Tiles Yard

# ---- Collection stream : remove the # and use your own files ----
 stream-marble   | x2.jpg | White marble floor
 stream-marble   | m4.jpg | Marble stair hall
 stream-granite  | g2.jpg | Granite kitchen
 stream-granite  | g1.jpg | Dark stone kitchen
 stream-tiles    | t4.jpg | Tiled living floor
 stream-tiles    | t6.jpg | Tiled hall
 stream-sanitary | s6.jpg | Marble bathroom
 stream-sanitary | s3.jpg | Stone shower

# ---- Gallery photos ----
marble   | m1.jpg | Morwad White
marble   | m3.jpg | Nirjharna White
marble   | m2.jpg| Makrana white
marble   | m4.jpg| Dungri White

granite  | g2.jpg | South Black 
granite  | g1.jpg | River Black
granite  | g3.jpg | Pearl Black
granite  | g4.jpg | P-White

tiles    | t1.jpg | SOFITA CREMA |https://viewer.otus.in/panorama-viewer/panorama_1790959403762.webp
tiles    | t3.jpg | Rope Green |https://viewer.otus.in/panorama-viewer/panorama_1790959978380.webp
tiles    | t4.jpg | AURA AQUA |https://viewer.otus.in/panorama-viewer/panorama_1790955335070.webp
tiles    | t5.jpg | SATATUARIO GRASSY |https://viewer.otus.in/panorama-viewer/panorama_1790960244253.webp
tiles    | t6.jpg | PERSIAN BROWN |https://viewer.otus.in/panorama-viewer/panorama_1790959403762.webp
tiles    | t7.jpg | Malvi White |https://viewer.otus.in/panorama-viewer/panorama_1790958730444.webp
tiles    | t8.jpg | Indus Grey |https://viewer.otus.in/panorama-viewer/panorama_1790958059409.webp
tiles    | t9.jpg | Tiled hall |https://viewer.otus.in/panorama-viewer/panorama_1790959403762.webp



sanitary | s2.jpg | Wall-Mounted Commede 
sanitary | s3.jpg | Wall-Mounted Commede 
sanitary | s5.jpg | Table Top Basin 
sanitary | s4.jpg | Stand Basin
sanitary | s6.jpg | Table Top Basin 
sanitary | s7.jpg | Table Top Basin 
sanitary | s8.jpg | Stand Basin
sanitary | s9.jpg | Stand Basin
sanitary | s10.jpg | Stand Basin
sanitary | s11.jpg | EWS-Commede

`;
