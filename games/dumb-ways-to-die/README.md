# Dumb Ways to Die (Flash)

`main.swf` is web-ports/dumb-ways-to-die's `data/main.swf` with one change, for
computers: in the moose level ("bullet holes"), a hole you click stays plugged.
The game only counted a hole while a finger stayed on it, and a mouse is one
finger, so that level couldn't be won with a mouse. Only `dwtd.scenes.MooseScene`
was changed (new `plugAt`, called on touch/click and drag).
