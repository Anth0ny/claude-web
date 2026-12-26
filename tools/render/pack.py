import gzip,struct,json,numpy as np
T={'Uint32Array':np.uint32,'Float32Array':np.float32,'Uint16Array':np.uint16,'Int16Array':np.int16,'Uint8Array':np.uint8,'Int32Array':np.int32,'Int8Array':np.int8}
def load(f):
    b=gzip.open(f).read(); n=struct.unpack('<I',b[4:8])[0]; h=json.loads(b[8:8+n]); base=8+n
    return h['meta'],{a['name']:np.frombuffer(b,T[a['type']],a['length'],base+a['offset']) for a in h['arrays']}
