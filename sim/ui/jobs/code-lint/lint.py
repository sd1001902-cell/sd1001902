# 在云端用 ESLint 扫成品主程序，只开「真可能是错」的规则
import os,re,json,subprocess,tempfile,collections
R=os.environ['KH_ROOT'];d=tempfile.mkdtemp();h=open(R+'/index.html',encoding='utf8').read();s=re.search(r'<script>([\s\S]*?)</script>',h).group(1)
s=re.sub(r'data:image/[a-z]+;base64,[A-Za-z0-9+/=]+','data:,',s)
open(d+'/main.js','w',encoding='utf8').write(s);print('行',s.count('\n'),'字节',len(s.encode()),flush=True)
subprocess.run('npm init -y >/dev/null 2>&1; npm i --silent --no-audit --no-fund eslint@9 globals eslint-plugin-sonarjs@3 2>&1 | tail -2',shell=True,cwd=d)
rules={k:'error' for k in 'no-dupe-keys no-dupe-args no-dupe-else-if no-duplicate-case no-self-compare no-self-assign no-unreachable no-unreachable-loop no-constant-binary-expression no-compare-neg-zero use-isnan valid-typeof no-unsafe-negation no-unsafe-optional-chaining no-unsafe-finally no-sparse-arrays no-empty-pattern no-loss-of-precision no-setter-return getter-return no-redeclare no-shadow-restricted-names no-unmodified-loop-condition for-direction no-async-promise-executor no-new-wrappers no-template-curly-in-string no-useless-backreference no-misleading-character-class no-irregular-whitespace no-octal no-undef no-const-assign no-import-assign no-invalid-regexp no-obj-calls no-prototype-builtins no-unexpected-multiline no-useless-assignment no-ex-assign no-delete-var no-caller no-iterator no-proto no-throw-literal no-implicit-globals no-useless-concat no-lone-blocks'.split()}
rules['array-callback-return']=['error',{'checkForEach':False}];rules['no-fallthrough']='error';rules['no-constant-condition']=['error',{'checkLoops':False}];rules['no-cond-assign']=['error','except-parens'];rules['no-unused-expressions']=['error',{'allowShortCircuit':True,'allowTernary':True,'allowTaggedTemplates':True}]
rules['require-atomic-updates']='error';rules['no-use-before-define']=['error',{'functions':False,'classes':True,'variables':True}];rules['no-unused-vars']=['error',{'args':'none','caughtErrors':'none'}]
cfg="import globals from 'globals';export default [{files:['main.js'],languageOptions:{ecmaVersion:2022,sourceType:'script',globals:{...globals.browser}},linterOptions:{reportUnusedDisableDirectives:false},rules:%s}]"%json.dumps(rules)
open(d+'/eslint.config.mjs','w').write(cfg)
p=subprocess.run('node --max-old-space-size=12000 --stack-size=8000 node_modules/eslint/bin/eslint.js main.js -f json -o o.json',shell=True,cwd=d,capture_output=True,text=True,timeout=1100);print('退出',p.returncode,p.stderr[-800:],flush=True)
o=json.load(open(d+'/o.json'))[0]['messages'];C=collections.Counter(m['ruleId'] for m in o);L=s.split('\n');print(C.most_common())
for r,n in C.most_common():
    lim={'no-unused-vars':0,'no-use-before-define':60,'require-atomic-updates':60,'no-useless-assignment':90,'no-lone-blocks':0,'no-useless-concat':0}.get(r,45);k=0
    for m in o:
        if m['ruleId']!=r:continue
        k+=1
        if k>lim:break
        l=L[m['line']-1];c=m['column']-1;print('@@',r,m['line'],m['message'][:110],'|',l[max(0,c-60):c+110].replace('\t',' '))
