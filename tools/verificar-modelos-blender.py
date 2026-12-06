import bpy,json,struct,sys,hashlib
from pathlib import Path
root=Path(__file__).resolve().parent.parent
raw=(root/'art/remaster-modelos.glb').read_bytes()
length=struct.unpack_from('<I',raw,12)[0]
gltf=json.loads(raw[20:20+length])
used={primitive['material'] for mesh in gltf['meshes'] for primitive in mesh['primitives']}
expectedImages={gltf['textures'][gltf['materials'][index]['pbrMetallicRoughness']['baseColorTexture']['index']]['source'] for index in used}
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(root/'art/remaster-modelos.glb'))
meshes=[o for o in bpy.context.scene.objects if o.type=='MESH']
images=[image for image in bpy.data.images if image.type=='IMAGE' and image.packed_file]
report={'meshes':len(meshes),'embeddedImages':len(images),'materials':len(bpy.data.materials),
'uvAll':all(len(o.data.uv_layers)>0 for o in meshes),
'finite':all(all(abs(v)<1e6 for v in p.co) for o in meshes for p in o.data.vertices)}
report['sha256']=hashlib.sha256(raw).hexdigest()
print(report)
Path(sys.argv[sys.argv.index('--')+1] if '--' in sys.argv else root/'docs/recuperacao-7/evidencias/glb-blender.json').write_text(json.dumps(report,indent=2)+'\n')
assert report['meshes']==len(gltf['meshes']) and report['embeddedImages']==len(expectedImages) and report['uvAll'] and report['finite']
