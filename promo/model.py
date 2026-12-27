"""Build the hardback in local units. Run blender -b -P promo/model.py."""
import bpy as b
from pathlib import Path
b.ops.wm.read_factory_settings(use_empty=True)
def block(name,xyz,size,r):
    b.ops.mesh.primitive_cube_add(size=1, location=xyz)
    obj=b.context.object
    obj.name=name
    obj.dimensions=size
    b.ops.object.transform_apply(location=False,rotation=False,scale=True)
    bevel=obj.modifiers.new('Rounded edges','BEVEL')
    bevel.width=r
    bevel.segments=5
    bevel.harden_normals=True
    obj.modifiers.new('Normals','WEIGHTED_NORMAL')
block('Front',(0,0,.138),(2,2.82,.072),.034)
block('Back',(0,0,-.138),(2,2.82,.072),.034)
block('Spine',(-.99,0,0),(.12,2.822,.344),.059)
block('Paper',(.008,0,0),(1.922,2.753,.204),.012)
for i in range(14):
    block('Folio%d'%i,(.01,0,-.093+i*.01425),(1.924+(i%3)*.002,2.756,.009),.004)
b.ops.export_scene.gltf(filepath=str(Path(__file__).parent/'art/book.glb'),export_apply=True,export_yup=False,export_texcoords=False)
