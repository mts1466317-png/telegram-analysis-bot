"""Pocket passport. Run blender -b -P promo/model.py from the repository root."""
from math import cos,sin,pi
from pathlib import Path
import bpy as b
b.ops.wm.read_factory_settings(use_empty=True)

def sheet(name,z,w,h,depth,right,left=.02,x=0):
    outline=[]
    for corner,(sx,sy) in enumerate([(1,1),(-1,1),(-1,-1),(1,-1)]):
        r=right if sx>0 else left
        for i in range(9):
            a=(corner+i/8)*pi/2
            outline.append((sx*(w/2-r)+r*cos(a),sy*(h/2-r)+r*sin(a)))
    n=len(outline)
    vertices=[(u,v,d) for d in [-depth/2,depth/2] for u,v in outline]
    faces=[tuple(reversed(range(n))),tuple(range(n,2*n))]
    for i in range(n):
        j=(i+1)%n
        faces.append((i,j,n+j,n+i))
    mesh=b.data.meshes.new(name)
    mesh.from_pydata(vertices,[],faces)
    obj=b.data.objects.new(name,mesh)
    b.context.collection.objects.link(obj)
    obj.location=(x,0,z)
    if depth>.01:
        bevel=obj.modifiers.new('Edge finish','BEVEL')
        bevel.width=.005
        bevel.segments=3
        bevel.harden_normals=True
        obj.modifiers.new('Normals','WEIGHTED_NORMAL')
sheet('Front',.049,2,2.82,.022,.11)
sheet('Back',-.049,2,2.82,.022,.11)
b.ops.mesh.primitive_cylinder_add(vertices=32,radius=.06,depth=2.81,rotation=(pi/2,0,0),location=(-.961,0,0))
b.context.object.name='Fold'
for i in range(10):
    sheet('Folio%d'%i,-.034+i*.007,1.945+(i%3)*.002,2.762,.0066,.09,x=.002)
b.ops.export_scene.gltf(filepath=str(Path(__file__).parent/'art/book.glb'),export_apply=True,export_yup=False,export_texcoords=False)
