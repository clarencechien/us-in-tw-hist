"""Blender 4.3: blender -b -t 2 -P tools/jeep.py
Original period-inspired utility car. Blender -Y is the rear (glTF +Z).
"""
import bpy, math, os
from math import pi, sin, cos
from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)
mats = {}
def paint(hexcode):
    if hexcode not in mats:
        m=bpy.data.materials.new(hexcode)
        m.diffuse_color=tuple((v/255)**2.2 for v in bytes.fromhex(hexcode))+(1,)
        m.roughness=.73
        mats[hexcode]=m
    return mats[hexcode]

olive,black,rubber,drab,seat,metal,ivory='606540','242822','282a25','505435','7c7750','9d9c82','fff0c7'
group='body'
def add(c, bevel=0):
    o=bpy.context.object
    o.data.materials.append(paint(c))
    o['part']=group
    if bevel:
        b=o.modifiers.new('Soft edge','BEVEL')
        b.width=bevel
        b.segments=2
        bpy.ops.object.modifier_apply(modifier=b.name)
    return o

def block(p,size,c=olive,r=0,rot=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(size=1,location=p,rotation=rot)
    o=bpy.context.object
    o.dimensions=size
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    return add(c,r)

def rod(a,b,r,c=olive,n=16):
    v=Vector(b)-Vector(a)
    bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=v.length,vertices=n,location=(Vector(a)+Vector(b))/2)
    o=add(c)
    o.rotation_euler=v.to_track_quat('Z','Y').to_euler()
    return o

def ring(p,r,t,c,rot):
    bpy.ops.mesh.primitive_torus_add(location=p,rotation=rot,major_radius=r,minor_radius=t,major_segments=32,minor_segments=10)
    return add(c)
def roundpart(p,scale,c):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=16,ring_count=10,location=p)
    bpy.context.object.scale=scale
    for polygon in bpy.context.object.data.polygons:polygon.use_smooth=True
    return add(c)

# Frame, floors, folded sheet steel, tailgate, hood and grille
block((0,0,.48),(1.37,3.36,.21),drab,.045)
block((0,-.65,.64),(1.60,2,.14),olive,.03)
block((0,-1.58,.87),(1.59,.14,.62),olive,.035)
block((0,-1.666,.9),(1.18,.038,.4),drab,.02)
block((0,1.04,.80),(1.17,1.32,.68),drab,.115)
# Folded rounded hood, with a rolled shoulder and a dark lower seam.
block((0,1.061,1.107),(1.24,1.35,.246),olive,.115)
for side in (-1,1):
    rod((side*.617,.5,1.09),(side*.617,1.665,1.09),.009,black)
    block((side*.608,1.49,1.022),(.04,.045,.189),black,.01)
    block((side*.62,1.49,1.114),(.029,.103,.022),metal,.006)
    block((side*.402,1.385,1.241),(.061,.136,.026),drab,.012)
    block((side*.402,1.385,1.261),(.054,.125,.019),rubber,.006)
    block((side*.375,.56,1.236),(.103,.15,.014),drab,.004)
    rod((side*.375-.063,.496,1.25),(side*.375+.063,.496,1.25),.014,drab)
    for yy in (.535,.603):
        rod((side*.375,yy,1.24),(side*.375,yy,1.25),.008,metal,6)
block((0,.36,.93),(1.6,.37,.6),olive,.025)
block((0,1.72,.85),(1.24,.08,.69),drab,.04)
for i in range(-4,5):block((i*.088,1.769,.87),(.046,.024,.48),black,.011)
for y in [-1.76,1.85]:block((0,y,.47),(1.92,.145,.16),drab,.02)
for s in (-1,1):
    block((.77*s,-1.05,.86),(.14,1.16,.59),olive,.061)
    block((.68*s,-1.12,.78),(.32,.94,.43),olive,.025)
    block((.74*s,.99,.935),(.42,1.41,.097),olive,.043)
    block((.81*s,.31,.73),(.24,.1,.49),olive,.015,(.29,0,0))
    block((.82*s,-.12,.49),(.26,.8,.085),drab,.02)
    rod((.52*s,1.73,1.04),(.52*s,1.794,1.04),.123,black)
    rod((.52*s,1.79,1.04),(.52*s,1.805,1.04),.097,ivory)
    rod((.697*s,-1.65,.84),(.697*s,-1.70,.84),.075,black)
    rod((.697*s,-1.70,.84),(.697*s,-1.717,.84),.056,'cb3525')
    rod((s*.773,.31,1.19),(s*.773,.19,1.888),.034)
    rod((s*.775,.28,1.27),(s*1.00,.43,1.58),.015,drab)
    rod((s*1.00,.42,1.58),(s*1.00,.455,1.58),.09,black)
    rod((s*1.00,.415,1.58),(s*1.00,.425,1.58),.078,'a8b9b7')
    block((s*.397,-.31,.743),(.625,.6,.15),seat,.07)
    block((s*.397,-.61,.986),(.63,.115,.502),seat,.05,(-.16,0,0))
    rod((s*.69,-.63,.71),(s*.69,-.68,1.16),.019,drab)
    for yy in (-1.38,-.78):
        rod((s*.829,yy-.085,1.04),(s*.829,yy+.085,1.04),.017,black)
block((0,-1.224,.85),(1.14,.53,.155),seat,.063)
block((0,-1.495,1.06),(1.12,.102,.34),seat,.039)
for z,y in [(1.242,.307),(1.88,.19)]:block((0,y,z),(1.596,.068,.079),olive,.012)
rod((0,.31,1.24),(0,.19,1.88),.017)
for x in [-.4,.4]:
    rod((x,.19,1.85),(x+.18,.259,1.38),.009,black)
    rod((x+.038,.26,1.371),(x+.314,.26,1.393),.011,black)
rod((-.398,.195,1.028),(-.398,-.098,1.21),.03,black)
group='rim'
rod((-.398,-.098,1.21),(-.398,-.119,1.223),.039,metal)
ring((-.398,-.098,1.21),.193,.015,black,(1.018,0,0))
for a in (0,2*pi/3,4*pi/3):
    rod((-.398,-.098,1.21),(-.398+.19*cos(a),-.098+.1*sin(a),1.21+.16*sin(a)),.009,black)
group='body'
# Instrument bezels and control knobs. Faces share a single dial texture.
for i in range(4):
    x=i*.117-.137
    r=.062 if i==1 else .045
    rod((x,.183,1.106),(x,.155,1.106),r+.004,black,28)
    ring((x,.154,1.106),r,.004,metal,(pi/2,0,0))
for i in range(6):
    x=i*.086-.175
    rod((x,.184,.998),(x,.144,.998),.008,metal)
    rod((x,.15,.998),(x,.128,.998),.017,black)
# Glazing channels, hinges, clamps, windscreen bolts, grab handle
for side in (-1,1):
    for x in (.031,.742):
        rod((x*side,.293,1.277),(x*side,.19,1.846),.008,rubber)
    for z,y in [(1.284,.293),(1.839,.19)]:
        rod((side*.031,y,z),(side*.742,y,z),.008,rubber)
    for x in (.052,.33,.686,.76):
        for z,y in [(1.24,.271),(1.88,.155)]:
            rod((side*x,y+.004,z),(side*x,y-.006,z),.009,drab,6)
    block((side*.408,.141,1.876),(.142,.073,.078),drab,.02)
    rod((side*.414,.109,1.868),(side*.414,.096,1.868),.021,black)
    block((side*.684,.239,1.23),(.095,.065,.096),drab,.01)
    rod((side*.622,.215,1.25),(side*.739,.215,1.25),.017,metal)
    rod((side*.684,.224,1.25),(side*.684,.143,1.147),.012,drab)
    # Rolled tub edge and rear reflectors
    rod((side*.772,-1.58,1.153),(side*.772,-.498,1.153),.022,olive)
    rod((side*.706,-1.64,1.028),(side*.706,-1.68,1.028),.036,metal)
    rod((side*.706,-1.68,1.028),(side*.706,-1.686,1.028),.028,'cb3525')
    block((side*.744,-1.769,.526),(.226,.175,.18),olive,.028)
    ring((side*.744,-1.889,.508),.052,.015,drab,(0,0,0))
    for dz in (.78,1.08):
        rod((side*.596,-1.666,dz),(side*.596,-1.71,dz),.017,drab,6)
for x in (.337,.611):
    rod((x,.18,1.104),(x,.059,1.104),.014,drab)
rod((.333,.059,1.104),(.616,.059,1.104),.016,drab)
# Strapped canvas pack on the rear carrier.
block((-.428,-1.778,.897),(.403,.257,.521),seat,.091)
block((-.428,-1.819,1.074),(.427,.23,.204),seat,.068)
block((-.428,-1.797,.627),(.454,.302,.042),drab,.012)
for x in (-.54,-.316):
    block((x,-1.8,.906),(.044,.281,.546),drab,.021)
    block((x,-1.941,.96),(.056,.018,.039),metal,.006)
    block((x,-1.955,.96),(.042,.01,.024),drab,.006)
rod((0,-.07,.58),(0,-.18,1.04),.012,black)
roundpart((0,-.18,1.04),(.033,)*3,black)
for y in (-1.103,1.068):rod((-.815,y,.39),(.815,y,.39),.066,black)

# Stenciled star on hood
mesh=bpy.data.meshes.new('star')
pts=[((.443 if i%2==0 else .187)*sin(i*pi/5),1.054+(.443 if i%2==0 else .187)*cos(i*pi/5),1.233) for i in range(10)]
mesh.from_pydata(pts,[],[list(reversed(range(10)))])
obj=bpy.data.objects.new('star',mesh)
bpy.context.collection.objects.link(obj)
obj['part']='body'
mesh.materials.append(paint('eee9cf'))

group='driver'
skin='bb8762'
# Seated chauffeur, profiled for the passenger looking across at him.
x0=-.395
hair='332b24'
shirt='52563b'
roundpart((x0,-.414,1.105),(.234,.164,.331),shirt)
roundpart((x0,-.408,1.3),(.244,.151,.105),shirt)
group='head'
rod((x0,-.421,1.33),(x0,-.398,1.536),.076,skin,24)
roundpart((x0,-.433,1.403),(.127,.096,.048),drab)
# The chin and cheeks overlap the cranium, with hair over the nape.
roundpart((x0,-.404,1.59),(.109,.132,.145),skin)
roundpart((x0,-.359,1.538),(.096,.099,.092),skin)
roundpart((x0,-.305,1.492),(.066,.049,.045),skin)
roundpart((x0,-.279,1.564),(.022,.036,.043),'b7805c')
roundpart((x0,-.254,1.553),(.019,.024,.014),'b7805c')
roundpart((x0,-.261,1.515),(.038,.01,.006),'874e3c')
roundpart((x0,-.466,1.605),(.114,.087,.138),hair)
roundpart((x0,-.411,1.67),(.114,.139,.086),hair)
# Short bill and stitched band of the fatigue cap
roundpart((x0,-.415,1.708),(.129,.156,.078),olive)
roundpart((x0,-.415,1.671),(.133,.164,.035),drab)
roundpart((x0,-.271,1.656),(.128,.113,.014),olive)
roundpart((x0,-.414,1.782),(.015,.015,.007),drab)
for s in (-1,1):
    group='head'
    def pt(a,b,c):return (x0+s*a,b,c)
    roundpart(pt(.105,-.421,1.564),(.019,.032,.045),skin)
    roundpart(pt(.121,-.415,1.565),(.005,.015,.027),'955e45')
    roundpart(pt(.104,-.392,1.622),(.008,.03,.048),hair)
    # Tinted lenses and wire temples
    roundpart(pt(.053,-.276,1.594),(.055,.012,.039),black)
    roundpart(pt(.053,-.271,1.596),(.05,.012,.033),'374244')
    rod(pt(.103,-.28,1.607),pt(.114,-.444,1.601),.004,black,8)
    rod(pt(.006,-.269,1.604),pt(.048,-.269,1.611),.003,metal,8)
    group='driver'
    rod(pt(.087,-.4,1.39),pt(.202,-.41,1.366),.022,olive)
    a=pt(.193,-.409,1.292)
    b=pt(.249,-.23,1.078)
    cuff=pt(.235,-.278,1.14)
    c=pt(.169,-.069,1.264)
    roundpart(a,(.084,.083,.089),shirt)
    rod(a,cuff,.077,shirt)
    rod(cuff,pt(.24,-.264,1.12),.081,drab)
    group='hands'
    rod(cuff,b,.058,skin)
    roundpart(b,(.058,.06,.059),skin)
    rod(b,c,.047,skin)
    roundpart(c,(.046,.052,.04),skin)
    for j in range(4):
        joint=pt(.172-j*.008,-.08,1.24+j*.015)
        roundpart(joint,(.042,.047,.012),'ba845f')
        roundpart(pt(.193-j*.008,-.093,1.243+j*.015),(.022,.033,.011),'bb8762')
    # A thin watch cuff and a light-catching watch case on the left wrist.
    if s<0:
        rod(pt(.197,-.126,1.197),pt(.187,-.106,1.221),.051,'493829')
        roundpart(pt(.218,-.102,1.233),(.024,.019,.018),metal)
    for i in range(4):
        roundpart(pt(.166-i*.008,-.036,1.239+i*.015),(.029,.018,.01),'ba845f')
    roundpart(pt(.143,-.079,1.257),(.02,.035,.024),skin)
    group='driver'
    rod(pt(.113,-.388,.864),pt(.133,.04,.915),.099,drab)

# The right passenger is visible from outside. His hands rest on a map.
group='officer'
x0=.395
roundpart((x0,-.41,1.105),(.233,.171,.316),drab)
roundpart((x0,-.41,1.292),(.257,.151,.112),drab)
for s in (-1,1):
    rod(pt(.102,-.406,1.392),pt(.205,-.406,1.364),.018,seat)
    a=pt(.199,-.408,1.302)
    b=pt(.247,-.27,1.007)
    c=pt(.108,-.059,1.003)
    roundpart(a,(.082,.084,.091),drab)
    rod(a,pt(.23,-.31,1.104),.078,drab)
    rod(pt(.23,-.31,1.104),b,.055,skin)
    roundpart(b,(.056,.061,.06),skin)
    rod(b,c,.047,skin)
    roundpart(c,(.05,.053,.042),skin)
    rod(pt(.113,-.388,.864),pt(.133,.04,.915),.099,drab)
block((x0,-.022,.97),(.373,.264,.006),ivory,0,(.13,0,0))

# Individually parented wheels with raised treads
centers={}
for i,(x,y,z) in enumerate([(-.794,-1.103,.39),(.794,-1.103,.39),(-.794,1.068,.39),(.794,1.068,.39),(.18,-1.81,1.012)]):
    group='wheel'+str(i) if i<4 else 'body'
    centers[group]=(x,y,z) if i<4 else (0,0,0)
    def pos(a,b,c):
        return (x+a,y+b,z+c) if i<4 else (x+b,y-a,z+c)
    ring((x,y,z),.275,.112,rubber,(0,pi/2,0) if i<4 else (pi/2,0,0))
    rod(pos(-.095,0,0),pos(.095,0,0),.206,olive,32)
    rod(pos(-.123,0,0),pos(.123,0,0),.098,drab)
    if i==4:
        ring((x,y-.098,z),.178,.018,drab,(pi/2,0,0))
        ring((x,y-.119,z),.078,.012,olive,(pi/2,0,0))
        for j in range(5):
            a=j*2*pi/5
            rod(pos(.12,.066*sin(a),.066*cos(a)),pos(.14,.066*sin(a),.066*cos(a)),.012,metal,6)
    for j in range(26):
        a=j*pi/13
        block(pos(0,.371*cos(a),.371*sin(a)),(.194,.04,.065),rubber,0,(a,0,0 if i<4 else -pi/2))
    for j in range(6):
        a=j*pi/3
        rod(pos(-.106,.13*sin(a),.13*cos(a)),pos(.106,.13*sin(a),.13*cos(a)),.019,black,6)
# Merge pieces by moving part, retaining separate pivots.
for key in ['body','rim','hands','driver','officer','head','wheel0','wheel1','wheel2','wheel3']:
    bpy.ops.object.select_all(action='DESELECT')
    for ob in bpy.context.scene.objects:
        if ob.get('part')==key:
            ob.select_set(True)
            bpy.context.view_layer.objects.active=ob
    bpy.ops.object.join()
    bpy.context.scene.cursor.location=centers.get(key,(0,0,0))
    bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
    bpy.ops.object.transform_apply(location=False,rotation=True,scale=True)
    bpy.context.object.name=key
target=os.path.abspath('src/assets/jeep.glb')
bpy.ops.export_scene.gltf(filepath=target,export_format='GLB',export_texcoords=False,export_yup=True,export_animations=False)
