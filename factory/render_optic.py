import bpy, math
from mathutils import Vector
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
def mat(name,col,metal=0,rough=.4):
 m=bpy.data.materials.new(name);m.diffuse_color=(*col,1);m.use_nodes=True
 p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*col,1);p.inputs['Metallic'].default_value=metal;p.inputs['Roughness'].default_value=rough
 return m
brass=mat('Antique brass',(.36,.22,.11),.85,.29)
black=mat('Anodized graphite',(.055,.049,.042),.8,.32)
blade=mat('Satin shutter steel',(.16,.14,.105),.8,.34)
void=mat('Optical black',(.009,.008,.006),.05,.8)
def ring(name,rout,rin,z,depth,m):
 n=128;v=[(r*math.cos(2*math.pi*i/n),r*math.sin(2*math.pi*i/n),zz) for zz in (z-depth/2,z+depth/2) for r in (rout,rin) for i in range(n)]
 f=[]
 for i in range(n):
  j=(i+1)%n
  f.extend([(i,j,2*n+j,2*n+i),(n+i,3*n+i,3*n+j,n+j),(2*n+i,2*n+j,3*n+j,3*n+i),(i,n+i,n+j,j)])
 me=bpy.data.meshes.new(name);me.from_pydata(v,[],f);me.update();o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o);o.data.materials.append(m)
 b=o.modifiers.new('Machined edges','BEVEL');b.width=.018;b.segments=3;o.modifiers.new('Normals','WEIGHTED_NORMAL')
 return o
ring('Outer barrel',2.0,1.83,0,.25,black)
ring('Brass chamfer',1.96,1.90,.145,.05,brass)
ring('Inner bezel',1.82,1.58,.10,.12,black)
ring('Precision ring',1.72,1.69,.19,.035,brass)
ring('Inner aperture rim',1.58,1.53,.145,.04,brass)
for i in range(72):
 a=i*math.tau/72;r=1.865
 bpy.ops.mesh.primitive_cube_add(size=1,location=(r*math.cos(a),r*math.sin(a),.15))
 o=bpy.context.object;o.name='Engraved index';o.rotation_euler.z=a;o.scale=(.048 if i%6==0 else .022,.011,.007);o.data.materials.append(brass)
for i in range(6):
 a=i*math.tau/6
 points=[(0,1.54),(1.24,.96),(1.47,.12),(.60,-.49),(.08,-.61),(-.51,.37)]
 v=[(x*math.cos(a)-y*math.sin(a),x*math.sin(a)+y*math.cos(a),.075+i*.013) for x,y in points]
 me=bpy.data.meshes.new('Iris blade');me.from_pydata(v,[],[tuple(range(len(v)))]);me.update()
 o=bpy.data.objects.new('Iris blade %d'%i,me);bpy.context.collection.objects.link(o);o.data.materials.append(blade);s=o.modifiers.new('Thickness','SOLIDIFY');s.thickness=.035;b=o.modifiers.new('Edge','BEVEL');b.width=.012;b.segments=3
bpy.ops.mesh.primitive_cylinder_add(vertices=96,radius=.62,depth=.055,location=(0,0,-.055));bpy.context.object.data.materials.append(void)
def aim(o,p):o.rotation_euler=(Vector(p)-o.location).to_track_quat('-Z','Y').to_euler()
bpy.ops.object.camera_add(location=(0,-.36,6.5));c=bpy.context.object;aim(c,(0,0,0));c.data.type='ORTHO';c.data.ortho_scale=4.5;bpy.context.scene.camera=c
for name,pos,power,color,size in [('Key',(-3,-2,5),600,(1,.82,.62),4),('Strip',(3,1,3),420,(.76,.85,1),3),('Rim',(0,4,2),300,(1,.63,.32),2)]:
 bpy.ops.object.light_add(type='AREA',location=pos);o=bpy.context.object;o.name=name;o.data.energy=power;o.data.color=color;o.data.shape='DISK';o.data.size=size;aim(o,(0,0,0))
s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=20;s.cycles.use_denoising=False;bpy.context.view_layer.cycles.use_denoising=False;s.render.resolution_x=640;s.render.resolution_y=640;s.render.resolution_percentage=100;s.render.film_transparent=True;s.render.image_settings.file_format='PNG';s.render.filepath='/tmp/factory-optic.png';s.world.color=(.16,.16,.16)
bpy.ops.wm.save_as_mainfile(filepath='/workspace/castle-inspection/factory-optic.blend')
bpy.ops.render.render(write_still=True)
