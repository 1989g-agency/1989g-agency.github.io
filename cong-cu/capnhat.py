#!/usr/bin/env python3
"""Cập nhật trang 1989G: nén video mới, ghép chữ từ noi-dung.txt và tac-pham.txt vào index.html, rồi đăng.
   python3 cong-cu/capnhat.py          làm hết và hỏi trước khi đăng
   python3 cong-cu/capnhat.py --chi-ghep   chỉ xử lý trên máy, không đăng"""
import hashlib,html,os,re,subprocess,sys,unicodedata
from pathlib import Path
R=Path(__file__).resolve().parent.parent;os.chdir(R)
os.environ['PATH']=os.pathsep.join([str(Path.home()/'.local/bin'),'/opt/homebrew/bin','/usr/local/bin',os.environ.get('PATH','')])
DAI=30   # số giây tối đa của mỗi video mới
VIDEO={'.mp4','.mov','.m4v','.mkv','.avi','.mxf'}
esc=lambda t:html.escape(t.strip(),quote=False)
def loi(m):sys.exit('\nDỪNG LẠI: '+m+'\nTrang trên mạng chưa thay đổi.')
def chay(*a,**k):return subprocess.run(a,check=True,**k)

def ma(ten):
    t=unicodedata.normalize('NFD',ten.lower().replace('đ','d'))
    return re.sub(r'[^a-z0-9]+','-',''.join(c for c in t if not unicodedata.combining(c))).strip('-') or 'video'

def nen(src,m):
    """tạo assets/v/<m>.mp4 và ảnh bìa; trả về ngang hoặc doc"""
    tam=R/'cong-cu'/'tam.mp4';bia=R/'cong-cu'/'tam.jpg'
    try:
        chay('ffmpeg','-v','error','-y','-t',str(DAI),'-i',str(src),'-map','0:v:0','-map','0:a:0?','-map_metadata','-1',
          '-vf',"scale='if(gt(iw,ih),1280,720)':-2,fps=25,format=yuv420p",'-c:v','libx264','-crf','26','-preset','slow',
          '-c:a','aac','-b:a','96k','-write_tmcd','0','-movflags','+faststart',str(tam))
        chay('ffmpeg','-v','error','-y','-i',str(tam),'-frames:v','1','-q:v','4',str(bia))
    except subprocess.CalledProcessError:loi('không đọc được video "%s".'%src.name)
    w,h=subprocess.check_output(['ffprobe','-v','error','-select_streams','v:0','-show_entries','stream=width,height','-of','csv=p=0',str(tam)],text=True).strip().strip(',').split(',')[:2]
    tam.replace(R/'assets/v'/(m+'.mp4'));bia.replace(R/'assets/i'/(m+'.jpg'))
    return 'ngang' if int(w)>int(h) else 'doc'

def cho_dat(L,loai,huong):
    """chọn nhóm cho phim mới: theo chữ trong phần loại phim, rồi theo khung dọc, không có thì nhóm đầu"""
    N=[(i,x.strip()[1:-1].split('|')[0].strip()) for i,x in enumerate(L) if x.strip().startswith('[')]
    if not N:return len(L),'chung'
    gon=lambda t:ma(t).replace('-',' ')
    for i,n in N:
        if any(gon(c) in gon(loai) for c in n.split(',')):return i+1,n
    if huong=='doc':
        for i,n in N:
            if 'ngan' in gon(n):return i+1,n
    return N[0][0]+1,N[0][1]

def xep(P):
    """xếp phim của một nhóm thành các hàng: phim ngang theo bộ ba (một lớn, hai nhỏ), phim dọc tối đa bốn khung"""
    O=lambda p:'          <button class="fr" data-v="%s"><video src="assets/v/%s.mp4" poster="assets/i/%s.jpg" muted loop playsinline preload="none" data-play></video><span><b>%s</b>%s</span></button>'%(p[0],p[0],p[0],esc(p[1]),esc(p[2]))
    H=[]
    for loai in dict.fromkeys(p[3] for p in P):
        D=[p for p in P if p[3]==loai]
        while D:
            k=len(D)
            if loai=='ngang':n=2 if k in(2,4) else min(k,3)
            else:n=k if k<=4 else 3 if k in(5,6,7) else 4
            H.append('        <div class="hang %s%d rise">\n%s\n        </div>'%('n' if loai=='ngang' else 'd',n,'\n'.join(O(p) for p in D[:n])));D=D[n:]
    return '\n'.join(H)

def video_moi():
    tp=R/'tac-pham.txt';xong=R/'tu-lieu-moi/da-xong';xong.mkdir(parents=True,exist_ok=True)
    for f in sorted((R/'tu-lieu-moi').iterdir()):
        if f.suffix.lower() not in VIDEO or f.name.startswith('.'):continue
        ten=unicodedata.normalize('NFC',f.stem)
        if (R/'assets/v'/(ten+'.mp4')).exists():
            nen(f,ten);print('  Đã thay video:',ten)
        else:
            a,_,b=ten.partition(' - ');m=goc=ma(a);i=2
            while (R/'assets/v'/(m+'.mp4')).exists():m='%s-%d'%(goc,i);i+=1
            huong=nen(f,m);L=tp.read_text('utf-8').splitlines()
            k,nhom=cho_dat(L,b,huong)
            L.insert(k,'%s | %s | %s | %s'%(m,a.strip().replace('|',' '),(b.strip() or 'Video 1989G').replace('|',' '),huong))
            tp.write_text('\n'.join(L)+'\n','utf-8');print('  Đã thêm tác phẩm: %s (nhóm %s)'%(a,nhom))
        d=xong/f.name;i=2
        while d.exists():d=xong/('%s (%d)%s'%(f.stem,i,f.suffix));i+=1
        f.rename(d)

def ghep():
    s=(R/'index.html').read_text('utf-8');nd={}
    for n,x in enumerate((R/'noi-dung.txt').read_text('utf-8').splitlines(),1):
        if not x.strip() or x.lstrip().startswith('#'):continue
        k,c,v=x.partition(':')
        if not c or not v.strip():loi('noi-dung.txt dòng %d thiếu dấu hai chấm hoặc thiếu chữ: %s'%(n,x))
        nd[k.strip()]=v.strip()
    for k in sorted(set(re.findall(r'data-nd="(\w+)"',s))|{'facebook'}):
        if k not in nd:loi('noi-dung.txt thiếu mục "%s".'%k)
        v=nd[k];ds=[esc(p) for p in v.split('|') if p.strip()]
        moi=''.join('<li>%s</li>'%p for p in ds) if k.endswith('_gom') else '<br>'.join(ds)
        s=re.sub(r'(<(\w+)\b[^>]*data-nd="%s"[^>]*>).*?(</\2>)'%k,lambda m:m[1]+moi+m[3],s,flags=re.S)
    so=re.sub(r'\D','',nd['hotline'])
    if len(so)<9:loi('số hotline chưa đúng.')
    s=re.sub(r'href="tel:[^"]*"','href="tel:+84%s"'%so.lstrip('0'),s)
    s=re.sub(r'href="mailto:[^"]*"','href="mailto:%s"'%html.escape(nd['email']),s)
    s=re.sub(r'href="https://www\.facebook\.com/[^"]*"',lambda m:'href="%s"'%html.escape(nd['facebook']),s)
    s=re.sub(r'(name="description" content="[^"]*Hotline )[\d ]+',lambda m:m[1]+nd['hotline'],s)
    G=[];n=0
    for i,x in enumerate((R/'tac-pham.txt').read_text('utf-8').splitlines(),1):
        x=x.strip()
        if not x or x.startswith('#'):continue
        if x.startswith('['):
            if not x.endswith(']') or not x[1:-1].split('|')[0].strip():loi('tac-pham.txt dòng %d: tên nhóm phải nằm trong dấu [ ].'%i)
            t,_,m=x[1:-1].partition('|');G.append((t.strip(),m.strip(),[]));continue
        p=[y.strip() for y in x.split('|')]
        if len(p)!=4 or p[3] not in('ngang','doc'):loi('tac-pham.txt dòng %d phải có dạng: mã | tên | mô tả | ngang (hoặc doc).'%i)
        if not re.fullmatch(r'[\w-]+',p[0]) or not (R/'assets/v'/(p[0]+'.mp4')).exists():loi('tac-pham.txt dòng %d: không có video mã "%s".'%(i,p[0]))
        if not G:G.append(('Tác phẩm','',[]))
        G[-1][2].append(p);n+=1
    G=[g for g in G if g[2]]
    if not G:loi('tac-pham.txt chưa có tác phẩm nào.')
    if len({ma(g[0]) for g in G})<len(G):loi('tac-pham.txt có hai nhóm trùng tên.')
    T=['    <nav class="wk-nav" aria-label="Nhóm tác phẩm">']+['      <a href="#nhom-%s">%s</a>'%(ma(t),esc(t)) for t,_,_ in G]+['    </nav>']
    for t,m,P in G:
        T.append('    <section class="nhom" id="nhom-%s" aria-labelledby="t-%s">\n      <div class="nhom-h rise"><h3 id="t-%s">%s</h3>%s</div>\n%s\n    </section>'%(ma(t),ma(t),ma(t),esc(t),'<p>%s</p>'%esc(m) if m else '',xep(P)))
    s=re.sub(r'<!--TAC-PHAM-->.*?<!--/TAC-PHAM-->',lambda m:'<!--TAC-PHAM-->\n'+'\n'.join(T)+'\n    <!--/TAC-PHAM-->',s,flags=re.S)
    K=[]
    for i,x in enumerate((R/'khach-hang.txt').read_text('utf-8').splitlines(),1):
        x=x.strip()
        if not x or x.startswith('#'):continue
        p=[y.strip() for y in x.split('|')]
        if len(p)!=3 or not p[1]:loi('khach-hang.txt dòng %d phải có dạng: mã logo | tên khách | lĩnh vực.'%i)
        if p[0]=='-':o='<strong>%s</strong>'%esc(p[1])
        else:
            f=next((e for e in('.webp','.svg','.png') if (R/'assets/logo'/(p[0]+e)).exists()),None) if re.fullmatch(r'[\w-]+',p[0]) else None
            if not f:loi('khach-hang.txt dòng %d: không có logo "%s" trong assets/logo.'%(i,p[0]))
            o='<img src="assets/logo/%s%s" alt="" loading="lazy">'%(p[0],f)
        K.append('    <li class="rise"><span>%s</span>%s%s</li>'%(o,'' if p[0]=='-' else '<b>%s</b>'%esc(p[1]),esc(p[2])))
    s=re.sub(r'<!--KHACH-HANG-->.*?<!--/KHACH-HANG-->',lambda m:'<!--KHACH-HANG-->\n'+'\n'.join(K)+'\n    <!--/KHACH-HANG-->',s,flags=re.S)
    dc=R/'cong-cu/dia-chi.txt';u=dc.read_text().strip().rstrip('/')+'/' if dc.exists() else ''
    s=re.sub(r'(og:url" content=")[^"]*',lambda m:m[1]+u,s)
    s=re.sub(r'(og:image" content=")[^"]*',lambda m:m[1]+u+'assets/i/reel.jpg',s)
    ds=R/'cong-cu/dia-chi-sheet.txt';su=ds.read_text().strip() if ds.exists() else ''
    if su and not re.fullmatch(r'https://script\.google\.com/macros/s/[\w-]+/exec',su):loi('cong-cu/dia-chi-sheet.txt phải là địa chỉ dạng https://script.google.com/macros/s/.../exec')
    s=re.sub(r'data-sheet="[^"]*"','data-sheet="%s"'%su,s)
    for f in('style.css','app.js'):
        h=hashlib.md5((R/f).read_bytes()).hexdigest()[:8];s=re.sub(r'"%s(\?v=\w+)?"'%re.escape(f),'"%s?v=%s"'%(f,h),s)
    (R/'index.html').write_text(s,'utf-8');print('  Đã ghép chữ và %d tác phẩm.'%n);return u

def dang(u):
    if not (R/'.git').exists():print('Trang chưa nối với nơi đăng.');return
    chay('git','add','-A')
    if subprocess.run(['git','diff','--cached','--quiet']).returncode:chay('git','commit','-q','-m','Cap nhat noi dung')
    try:
        chay('git','pull','-q','--rebase','origin','main');chay('git','push','-q','origin','HEAD:main')
    except subprocess.CalledProcessError:loi('không đẩy lên GitHub được. Kiểm tra mạng rồi chạy lại.')
    print('\nĐÃ ĐĂNG. Khoảng 1 đến 2 phút sau, xem tại',u)

if __name__=='__main__':
    print('Đang xử lý...');video_moi();u=ghep()
    if '--chi-ghep' not in sys.argv:
        subprocess.run(['open',str(R/'index.html')])
        if input('\nBản xem thử đã mở trong trình duyệt. Gõ c rồi Enter để ĐĂNG, Enter để thôi: ').strip().lower()=='c':dang(u)
        else:print('Chưa đăng. Chạy lại khi sẵn sàng.')
