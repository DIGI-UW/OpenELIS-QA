#!/usr/bin/env python3
"""Build the two coded-answer return bundles for OGC-1742 (tests/referral-return-fhir.spec.ts
TC-RRET-07 and 08).

Usage: coded-return.py <task-uuid> <servicerequest-uuid> <tag> <coded|control> > bundle.json
  Seed two referrals of a coded test (answers MTB DETECTED, NOT DETECTED) with
  createDispatchedReferral tags RET-CODED and RET-CODECTL, read each referral's Task and
  ServiceRequest fhir_uuid, build one bundle each, then push.sh it. The webapp's
  remote.source.uri must be the HTTPS simulator (https://qa-extlab.openelis.org/fhir on
  testing); develop refuses plain-HTTP external FHIR servers.
  coded    first coding LOINC LA11883-8, second coding the local text NOT DETECTED
  control  the local coding only
"""
import contextlib
import importlib.util
import io
import json
import os
import sys

task, sr, tag, kind = sys.argv[1:5]
spec = importlib.util.spec_from_file_location('build', os.path.join(os.path.dirname(__file__), 'build.py'))
build = importlib.util.module_from_spec(spec)
with contextlib.redirect_stdout(io.StringIO()):  # build.py prints and writes bundles/ on import
    spec.loader.exec_module(build)
CODE = {"coding": [{"system": "http://loinc.org", "code": "85362-2", "display": "MTB complex DNA"}]}
LOCAL = {"system": "http://openelis-global.org/dictionary", "code": "NOT DETECTED", "display": "NOT DETECTED"}
LOINC = {"system": "http://loinc.org", "code": "LA11883-8", "display": "Not detected"}
value = {"coding": ([LOINC, LOCAL] if kind == 'coded' else [LOCAL]), "text": "MTB not detected"}
resources = build.ret_bundle(tag, task, sr, "normal", CODE)
obs = resources[-1]
obs.pop("valueQuantity", None)
obs["valueCodeableConcept"] = value
json.dump({"resourceType": "Bundle", "type": "transaction", "entry": [
    {"resource": r, "request": {"method": "PUT", "url": f"{r['resourceType']}/{r['id']}"}} for r in resources]},
    sys.stdout, indent=1)
