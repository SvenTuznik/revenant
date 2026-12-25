"""Private, local-only Riot Match-V5 sampler. Python 3.9+. No external packages.
Export only anonymous game records. No names, match IDs, credentials or PUUIDs.
Use --folder with original Match-V5 and timeline pairs, or a personal key locally.
"""
import argparse, json, getpass, os, random, re, time
from pathlib import Path
from urllib import request, error
from urllib.parse import quote
ITEMS={int(k):v for k,v in {"2502":"unend","2504":"kaenic","2510":"dusk","3065":"vis","3073":"plate","3075":"thorn","3089":"cap","3102":"banshee","3116":"ryl","3135":"void","3143":"rand","3146":"gun","3152":"rocket","3157":"zhon","3165":"morello","3742":"dead","4401":"force","4633":"rift","6653":"liand","6665":"jak","8010":"blood","8020":"abyss"}.items()}
OTHER=set([2065,2501,2503,2512,2517,2520,2522,2523,2524,2525,2526,3003,3004,3026,3031,3032,3033,3036,3046,3050,3053,3068,3071,3072,3074,3078,3083,3084,3085,3087,3091,3094,3095,3100,3107,3109,3110,3115,3118,3119,3124,3137,3139,3142,3153,3156,3161,3179,3181,3190,3222,3302,3504,3508,3748,3814,4005,4628,4629,4645,4646,6333,6609,6610,6616,6617,6620,6621,6631,6655,6657,6662,6664,6672,6673,6675,6676,6692,6694,6695,6696,6697,6698,6699,3041])
ROUTES={s:r for r,servers in {
 'americas':'NA1 BR1 LA1 LA2','europe':'EUW1 EUN1 TR1 RU ME1',
 'asia':'KR JP1','sea':'OC1 SG2 TW2 VN2'}.items() for s in servers.split()}
def pair_id(d):
    return d.get('metadata',{}).get('matchId','')
def eligible(d,patch):
    m=d.get('info',{})
    if (m.get('queueId')!=420 or m.get('mapId')!=11 or m.get('gameMode')!='CLASSIC'
        or not m.get('gameVersion','').startswith(patch+'.')): return
    ps=m.get('participants',[])
    if len(ps)!=10 or any(p.get('gameEndedInEarlySurrender') for p in ps):return
    j=[p for p in ps if p.get('teamPosition')=='JUNGLE']
    if len(j)!=2 or j[0].get('teamId')==j[1].get('teamId'):return
    for p,q in (j,j[::-1]):
        if p.get('championId')==82 and p.get('puuid') and 11 in (p.get('summoner1Id'),p.get('summoner2Id')):return p,q
def observe(d,t,patch):
    match=eligible(d,patch)
    if not match or not pair_id(d) or pair_id(d)!=pair_id(t):return
    p,q=match
    pid,enemy=p['participantId'],q['participantId']
    diff=[]; buys=[]
    for f in sorted(t.get('info',{}).get('frames',[]),key=lambda x:x['timestamp']):
        stamps=f['participantFrames']
        if str(pid) in stamps and str(enemy) in stamps:
            diff.append((f['timestamp'],stamps[str(pid)]['totalGold']-stamps[str(enemy)]['totalGold']))
        for e in f.get('events',[]):
            if e.get('participantId')!=pid:continue
            if e['type']=='ITEM_PURCHASED':buys.append((e['timestamp'],e['itemId']))
            if e['type']=='ITEM_UNDO':
                for i in range(len(buys)-1,-1,-1):
                    if buys[i][1]==e.get('beforeId'):
                        buys.pop(i);break
    def gold_before(t):
        return next((g for n,g in reversed(diff) if n<t and t-n<=65000),None)
    early=next((g for n,g in diff if 360000<=n<365000),None)
    obs=[]
    for ts,item in sorted(buys):
        if item not in ITEMS and item not in OTHER:continue
        if ts<365000:return
        obs.append([ITEMS.get(item,'other'),ts//60000,gold_before(ts)])
        if len(obs)==3:break
    if early is not None and obs:return p['puuid'],int(p['win']),early,obs
class NoRedirect(request.HTTPRedirectHandler):
    def redirect_request(self,*args):return None
class Riot:
    def __init__(self):
        self.key=os.environ.get('RIOT_API_KEY') or getpass.getpass('Private Riot API key (hidden): ')
        self.http=request.build_opener(NoRedirect())
        self.next=0
    def get(self,server,path):
        if server not in set(ROUTES)|set(ROUTES.values()):raise ValueError('Invalid server')
        req=request.Request('https://'+server.lower()+'.api.riotgames.com/lol/'+path,headers={'X-Riot-Token':self.key.strip()})
        for i in range(5):
            time.sleep(max(0,self.next-time.monotonic()))
            self.next=time.monotonic()+1.3
            try:
                with self.http.open(req,timeout=25) as r:return json.load(r)
            except error.HTTPError as e:
                if e.code==404:return None
                if e.code not in (429,500,502,503,504):raise SystemExit('Riot HTTP '+str(e.code)+'. Check key permissions or expiration.')
                time.sleep(max(2**i,int(e.headers.get('Retry-After','1'))))
            except error.URLError:time.sleep(2**i)
        raise SystemExit('Riot service unavailable after retries.')
def online(a,api):
    region=ROUTES[a.platform]
    ids=[]
    if a.ids:
        ids=a.ids.read_text(encoding='utf-8-sig').splitlines()
    else:
        league='league/v4/entries/RANKED_SOLO_5x5/'+a.tier+'/'+a.division+'?page='+str(a.page)
        users=[x['puuid'] for x in api.get(a.platform,league) or [] if x.get('puuid')]
        for puuid in random.Random(a.seed).sample(users,min(a.sample,len(users))):
            ids.extend(api.get(region,'match/v5/matches/by-puuid/'+quote(puuid,safe='')+'/ids?queue=420&count='+str(a.recent)) or [])
    for mid in dict.fromkeys(k.strip() for k in ids):
        if not re.fullmatch(r'[A-Z0-9]+_[0-9]+',mid):continue
        route=ROUTES.get(mid.split('_')[0])
        if not route:continue
        path='match/v5/matches/'+mid
        match=api.get(route,path)
        if match and eligible(match,a.patch):
            t=api.get(route,path+'/timeline')
            if t:yield match,t
def pairs(folder):
    files={}
    for f in folder.rglob('*.json'):
        try:d=json.loads(f.read_text(encoding='utf-8-sig'))
        except (ValueError,OSError):continue
        if not isinstance(d,dict) or not pair_id(d):continue
        m=d.get('info',{})
        if 'frames' in m or 'participants' in m:files.setdefault(pair_id(d),{})['t' if 'frames' in m else 'm']=f
    for z in files.values():
        if len(z)==2:yield tuple(json.loads(z[k].read_text(encoding='utf-8-sig')) for k in ('m','t'))
def main():
    p=argparse.ArgumentParser(description=__doc__)
    group=p.add_mutually_exclusive_group(required=True)
    group.add_argument('--ids',type=Path)
    group.add_argument('--folder',type=Path)
    group.add_argument('--sample',type=int,choices=range(1,51),metavar='1..50')
    p.add_argument('--patch',choices=['16.24','16.23'],default='16.24')
    p.add_argument('--platform',choices=ROUTES,default='NA1')
    p.add_argument('--recent',default=20,type=int,choices=range(1,101),metavar='1..100')
    p.add_argument('--tier',default='EMERALD',choices='IRON BRONZE SILVER GOLD PLATINUM EMERALD DIAMOND'.split())
    p.add_argument('--division',default='II',choices=['I','II','III','IV'])
    p.add_argument('--page',default=1,type=int)
    p.add_argument('--seed',default=24,type=int)
    p.add_argument('--output',type=Path,default=Path('revenant-games.json'))
    a=p.parse_args()
    if a.output.exists():p.error('Choose a new output name with --output or move the old export first.')
    players={}; rows=[]; seen=set()
    for d,t in (pairs(a.folder) if a.folder else online(a,Riot())):
        if pair_id(d) in seen:continue
        try:r=observe(d,t,a.patch)
        except (ValueError,KeyError,TypeError,IndexError):continue
        if r:
            who,win,early,items=r;seen.add(pair_id(d))
            rows.append([players.setdefault(who,len(players)),win,early,*items])
            if len(rows)>=20000:break
    if not rows:raise SystemExit('No eligible paired Mordekaiser jungle games for this patch.')
    with a.output.open('x',encoding='utf-8') as out:json.dump({'version':1,'patch':a.patch,'rows':rows},out)
    print('Anonymous games:',len(rows),'players:',len(players),'file:',a.output)
if __name__=='__main__':main()
