import json
D=65.02
cuts=[5.7,10.3,14.2,17.2,21.5,24.3,30.2,37.0,46.6,50.4,56.1,61.9]
sfx=[{"t":round(t-0.05,2),"name":"whip","gain":-20} for t in cuts]
sfx+=[{"t":12.9,"name":"boom","gain":-9},{"t":8.0,"name":"plane","gain":-26}]
sfx.sort(key=lambda x:x["t"])
json.dump({"fps":30,"duration":D,"ev":{},"sfx":sfx},open("00-setup/engine/src/videos/toon/timeline.json","w"),indent=1)
