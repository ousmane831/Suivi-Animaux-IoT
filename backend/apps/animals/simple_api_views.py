from django.http import JsonResponse

def zones_list(request):
    return JsonResponse({
        "message": "Liste des zones",
        "zones": []
    })

def herds_list(request):
    return JsonResponse({
        "message": "Liste des troupeaux",
        "herds": []
    })
