import bpy, math, random, os
from mathutils import Vector
random.seed(81)
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
def material(name,col,metal=0,rough=.6,texture=False):
 m=bpy.data.materials.new(name);m.use_nodes=True;p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*col,1);p.inputs['Metallic'].default_value=metal;p.inputs['Roughness'].default_value=rough
 if texture:
  n=m.node_tree.nodes;l=m.node_tree.links;noise=n.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=6;noise.inputs['Detail'].default_value=5
  ramp=n.new('ShaderNodeValToRGB');ramp.color_ramp.elements[0].position=.18;ramp.color_ramp.elements[0].color=(*(x*.4 for x in col),1);ramp.color_ramp.elements[1].position=.82;ramp.color_ramp.elements[1].color=(*(min(x*1.6,1) for x in col),1)
  l.new(noise.outputs['Fac'],ramp.inputs[0]);l.new(ramp.outputs[0],p.inputs['Base Color']);b=n.new('ShaderNodeBump');b.inputs['Strength'].default_value=.35;b.inputs['Distance'].default_value=.065;l.new(noise.outputs['Fac'],b.inputs['Height']);l.new(b.outputs[0],p.inputs['Normal'])
 return m
stone=[material('Basalt %d'%i,(.13+i*.012,.117+i*.009,.095+i*.007),rough=.88,texture=True) for i in range(5)]
floor=material('Worn limestone',(.16,.133,.105),rough=.75,texture=True);black=material('Blackened iron',(.035,.028,.021),.8,.34);brass=material('Aged brass',(.37,.23,.093),.76,.35);wood=material('Smoked oak',(.11,.062,.032),rough=.8,texture=True)
def cube(name,loc,scale,mat,bev=.03):
 bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.name=name;o.dimensions=scale;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.data.materials.append(mat)
 if bev: b=o.modifiers.new('Worn edges','BEVEL');b.width=bev;b.segments=2;o.modifiers.new('Normals','WEIGHTED_NORMAL')
 return o
def cylinder(name,loc,r,depth,mat):
 bpy.ops.mesh.primitive_cylinder_add(vertices=32,radius=r,depth=depth,location=loc);o=bpy.context.object;o.name=name;o.data.materials.append(mat);return o
def ringseg(name,cx,y,cz,r0,r1,a0,a1,depth,mat):
 angles=[a0+(a1-a0)*i/5 for i in range(6)]
 v=[(cx+r*math.cos(a),yy,cz+r*math.sin(a)) for yy in [y-depth/2,y+depth/2] for r in [r0,r1] for a in angles]
 f=[]
 for i in range(5):
  j=i+1;f.extend([(i,j,6+j,6+i),(12+i,18+i,18+j,12+j),(i,12+i,12+j,j),(6+i,6+j,18+j,18+i)])
 f.extend([(0,6,18,12),(5,17,23,11)])
 me=bpy.data.meshes.new(name);me.from_pydata(v,[],f);me.update();o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o);o.data.materials.append(mat);b=o.modifiers.new('Cut edges','BEVEL');b.width=.015;b.segments=2;return o
# Door opening x ±1.28, springline z 2.4, arch apex 3.68.
for row in range(13):
 z=.19+row*.40
 for j in range(-7,8):
  x=j*.72+(row%2)*.36
  if abs(x)<1.69 and z<2.4:continue
  if z>=2.4 and z<4.12 and abs(x)<math.sqrt(max(0,1.72**2-(z-2.4)**2))+.36:continue
  cube('Ashlar', (x,.22,z),(.69,.63,.37),random.choice(stone),.025)
for side in [-1,1]:
 for j in range(6):cube('Jamb', (side*1.5,-.10,.2+j*.4),(.40,.88,.38),stone[(j+2)%5],.025)
 for j in range(8):cube('Pier', (side*2.75,-.18,.25+j*.56),(.66,.95,.53),random.choice(stone),.036)
 for z in [.16,2.35,4.55]:cube('Pier cornice',(side*2.75,-.2,z),(.85,1.05,.14),stone[3],.035)
for i in range(15):ringseg('Carved voussoir',0,-.10,2.4,1.28,1.73,i*math.pi/15+.011,(i+1)*math.pi/15-.011,.9,stone[(i+2)%5])
for i in range(22):ringseg('Brass arch inlay',0,-.565,2.4,1.30,1.322,i*math.pi/22+.002,(i+1)*math.pi/22-.002,.028,brass)
# deep door, planks and bars, open slit
for side in [-1,1]:
 for i in range(6):
  x=side*(.115+i*.185)
  top=2.4+math.sqrt(max(0,1.26**2-(abs(x)+.09)**2))
  cube('Oak panel',(x,.66,top/2),(.17,.16,top),wood,.016)
 for z in [.55,1.85,2.8]:cube('Wrought iron brace',(side*.63,.55,z),(1.13,.07,.075),black,.01)
 cube('Door edge',(side*.075,.54,1.5),(.036,.08,3),brass,.007)
 for z in [.55,1.85,2.8]:
  for i in range(5): 
   bpy.ops.mesh.primitive_uv_sphere_add(segments=8,ring_count=4,radius=.022,location=(side*(.20+i*.2),.499,z));bpy.context.object.data.materials.append(brass)
for side in [-1,1]:
 # torches brackets and flame
 cube('Sconce',(side*2.08,-.47,1.87),(.23,.12,.44),black,.04)
 cylinder('Torch stem',(side*2.08,-.72,1.99),.055,.53,black)
 cylinder('Brazier',(side*2.08,-.72,2.24),.13,.09,brass)
 for i in range(5):
  m=bpy.data.materials.new('Flame');m.use_nodes=True;p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(1,.21+.1*i,.02,1);p.inputs['Emission Color'].default_value=(1,.13+.12*i,.015,1);p.inputs['Emission Strength'].default_value=4
  bpy.ops.mesh.primitive_uv_sphere_add(segments=12,ring_count=8,location=(side*2.08+random.uniform(-.07,.07),-.72+random.uniform(-.04,.04),2.39+random.uniform(-.04,.08)));o=bpy.context.object;o.scale=(.038,.04,.14+random.random()*.10);o.data.materials.append(m)
 bpy.ops.object.light_add(type='POINT',location=(side*2.08,-.92,2.46));o=bpy.context.object;o.data.energy=90;o.data.color=(1,.37,.10);o.data.shadow_soft_size=.28
for j in range(10):
 for i in range(-5,6):cube('Floor paver',(i*.84+(j%2)*.42,-.8-j*.65,-.065),(.81,.62,.14),floor,.016)
cube('Threshold',(0,-.62,.04),(2.7,.6,.15),stone[2])
def aim(o,p):o.rotation_euler=(Vector(p)-o.location).to_track_quat('-Z','Y').to_euler()
def area(name,pos,power,color,size,target):
 bpy.ops.object.light_add(type='AREA',location=pos);o=bpy.context.object;o.name=name;o.data.energy=power;o.data.color=color;o.data.shape='DISK';o.data.size=size;aim(o,target)
area('Cold moon',(-3,-4,6),550,(.51,.65,1),4,(0,0,2));area('Warm film key',(3,-4,4),430,(1,.76,.49),4,(0,0,1.9));area('Door shaft',(0,.45,3.4),100,(1,.64,.27),.6,(0,-3,0));area('Top rim',(0,-.5,5.3),170,(.78,.83,1),2,(0,0,2))
# very light atmosphere; bounded volume for performance
fog=bpy.data.materials.new('Atmosphere');fog.use_nodes=True;n=fog.node_tree.nodes;n.clear();out=n.new('ShaderNodeOutputMaterial');v=n.new('ShaderNodeVolumePrincipled');v.inputs['Density'].default_value=.022;v.inputs['Color'].default_value=(.50,.43,.34,1);fog.node_tree.links.new(v.outputs['Volume'],out.inputs['Volume']);cube('Light haze',(0,-2.3,2.3),(9,6,5.5),fog,0)
bpy.ops.object.camera_add(location=(0,-8.6,2.25));cam=bpy.context.object;aim(cam,(0,.1,2.28));cam.data.lens=38;bpy.context.scene.camera=cam
s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=48;s.cycles.use_denoising=False;bpy.context.view_layer.cycles.use_denoising=False;s.render.resolution_x=960;s.render.resolution_y=720;s.render.resolution_percentage=100;s.render.image_settings.file_format='PNG';s.render.filepath='/tmp/castle-gate.png';s.world.color=(.055,.055,.055);s.view_settings.view_transform='AgX'
bpy.ops.wm.save_as_mainfile(filepath='/workspace/castle-inspection/castle-gate.blend');bpy.ops.render.render(write_still=True)
